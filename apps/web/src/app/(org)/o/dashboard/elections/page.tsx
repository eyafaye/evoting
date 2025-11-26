"use client";

import React from "react";
import Link from "next/link";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Calendar,
  Edit,
  Loader2,
  Pause,
  Play,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { useOrgStore } from "@/hooks/use-org-store";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CreateOrgDialog from "@/app/(admin)/a/dashboard/organizations/_components/create-org-dialog";

import Restricted from "../_components/restricted";
import type {
  Candidate,
  Election,
  ElectionCandidate,
  Position,
  Vote,
} from "../../../../../../../server/prisma/generated/client";
import { CreateElectionDialog } from "./_components/create-election-dialog";
import { UpdateElectionDialog } from "./_components/update-election-form";
import { getStatusColor } from "./_lib";

export default function ElectionsPage() {
  const qc = useQueryClient();
  const { orgId, isAdmin } = useOrgStore();
  const { data, isLoading, isError } = useQuery(
    trpc.election.get.byOrganization.queryOptions(
      { organizationId: orgId as any },
      {
        enabled: !!orgId,
      }
    )
  );

  if (isLoading) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <Loader2 className="text-primary animate-spin" />
      </div>
    );
  }

  if (isError || !data || !orgId) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <p className="text-destructive">Failed to load data</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Restricted />;
  }

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Election Management
          </h2>
          <p className="text-gray-600">
            Create and manage university elections
          </p>
        </div>
        <CreateElectionDialog orgId={orgId} />
      </div>
      <div className="grid gap-6">
        {data.map((election) => (
          <ElectionCard
            key={election.id}
            //@ts-ignore
            election={election}
            orgId={orgId}
          />
        ))}
      </div>
      {data.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <p className="text-lg text-gray-500">No elections created yet.</p>
            <p className="mt-2 text-gray-400">
              Create your first election to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface ElectionCardProps {
  election: Election & {
    electionCandidate: Array<
      ElectionCandidate & {
        position: Position;
        candidate: Candidate;
        votes: Array<Vote>;
      }
    >;
    positions: Array<Position>;
    vote: Array<Vote>
  };
  orgId: string;
}

function ElectionCard({ election, orgId }: ElectionCardProps) {
  const qc = useQueryClient();
  console.log(election);
  const { mutateAsync, isPending } = useMutation(
    trpc.election.update.mutationOptions()
  );

  const { mutateAsync: mutateAsyncDelete, isPending: isPendingDelete } =
    useMutation(trpc.election.delete.id.mutationOptions());

  const positionsMap = election.electionCandidate.reduce(
    (acc, ec) => {
      if (!ec.position) return acc;
      if (!acc[ec.position.id]) {
        acc[ec.position.id] = {
          id: ec.position.id,
          name: ec.position.name,
          candidates: [],
        };
      }
      if (ec.candidate) {
        acc[ec.position.id].candidates.push(ec.candidate);
      }
      return acc;
    },
    {} as Record<string, { id: string; name: string; candidates: any[] }>
  );

  const positions = Object.values(positionsMap);

  const positionsWithCandidates = election.positions.map((position) => {
    const candidates = election.electionCandidate
      .filter((ec) => ec.position?.id === position.id && ec.candidate)
      .map((ec) => ec.candidate);
    return {
      id: position.id,
      name: position.name,
      candidates,
    };
  });

  return (
    <Card key={election.id}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">{election.title}</CardTitle>
            <CardDescription>{election.description}</CardDescription>
          </div>
          <Badge className={getStatusColor(election.status)} variant="outline">
            {election.status.charAt(0).toUpperCase() + election.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>
              {new Date(election.startDate).toLocaleDateString()} -{" "}
              {new Date(election.endDate).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Users className="h-4 w-4" />
            <span>{election.vote.length} votes cast</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Settings className="h-4 w-4" />
            <span>{election.positions.length} positions</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {positions.map((position) => (
            <Badge key={position.id} variant="outline" className="text-xs">
              {position.name} ({position.candidates.length} candidates)
            </Badge>
          ))}
        </div>
        <div className="flex items-center justify-between border-t pt-2">
          <div className="flex space-x-2">
            {election.status === "UPCOMING" && (
              <Button
                size="sm"
                disabled={
                  isPending ||
                  positionsWithCandidates.some((pos) => pos.candidates.length === 0)
                }
                onClick={async () => {
                  await mutateAsync(
                    {
                      id: election.id,
                      status: "ACTIVE",
                    },
                    {
                      onSuccess: () => {
                        qc.invalidateQueries({
                          queryKey: trpc.election.get.byOrganization.queryKey({
                            organizationId: orgId,
                          }),
                        });
                        toast.success("Election has officially started");
                      },
                      onError: (error) => {
                        console.error(error);
                        toast.error(error.message);
                      },
                    }
                  );
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play />
                Start
              </Button>
            )}
            {election.status === "ACTIVE" && (
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={async () => {
                  await mutateAsync(
                    {
                      id: election.id,
                      status: "COMPLETED",
                    },
                    {
                      onSuccess: () => {
                        qc.invalidateQueries({
                          queryKey: trpc.election.get.byOrganization.queryKey({
                            organizationId: orgId,
                          }),
                        });
                        toast.success("Election updated successfully");
                      },
                      onError: (error) => {
                        console.error(error);
                        toast.error(error.message);
                      },
                    }
                  );
                }}
              >
                <Pause />
                End
              </Button>
            )}
            {election.status !== "COMPLETED" && (
              <UpdateElectionDialog
                //@ts-ignore
                election={election}
                disabled={election.status === "ACTIVE"}
                orgId={orgId}
              />
            )}
            <Link
              href={`/o/dashboard/elections/${election.id}`}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
              })}
            >
              View
            </Link>
          </div>
          {election.status === "UPCOMING" && (
            <Button
              size="sm"
              variant="outline"
              disabled={isPendingDelete}
              onClick={async () => {
                await mutateAsyncDelete(
                  {
                    id: election.id,
                  },
                  {
                    onSuccess: () => {
                      qc.invalidateQueries({
                        queryKey: trpc.election.get.byOrganization.queryKey({
                          organizationId: orgId,
                        }),
                      });
                      toast.success("Election deleted successfully");
                    },
                    onError: (error) => {
                      console.error(error);
                      toast.error(error.message);
                    },
                  }
                );
              }}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 />
              Delete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

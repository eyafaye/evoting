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
import DetailsDialog from "@/app/(admin)/a/dashboard/results/_components/details-dialog";

import FinalResultsDialog from "../_components/final-results-dialog";
import { getStatusColor } from "../_lib";
import type {
  Candidate,
  Election,
  Position,
  Vote,
} from "../../../../../../../server/prisma/generated/client";

export default function ResultsPage() {
  const qc = useQueryClient();
  const { orgId } = useOrgStore();
  const { data, isLoading, isError } = useQuery(
    trpc.election.get.byOrganization.queryOptions(
      { organizationId: orgId },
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

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Election Results</h2>
          <p className="text-gray-600">
            View detailed results and analytics for all elections
          </p>
        </div>
      </div>
      <div className="grid gap-6">
        {data.map((election) => (
          <Card key={election.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-xl">{election.title}</CardTitle>
                  <CardDescription>{election.description}</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(election.status)}>
                    {election.status}
                  </Badge>
                  {election.status === "COMPLETED" && (
                    <DialogButton
                      //@ts-ignore
                      election={election}
                    />
                  )}
                </div>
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
                  <span>{election.totalVotes} votes</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Settings className="h-4 w-4" />
                  <span>{election.positions.length} positions</span>
                </div>
              </div>
              <div className="mt-4">
                <h4 className="mb-2 text-sm font-medium text-gray-900">
                  Positions:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {election.positions.map((position) => (
                    <Badge
                      key={position.id}
                      variant="outline"
                      className="text-xs"
                    >
                      {position.name} ({position.candidates.length} candidates)
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {data.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <p className="text-lg text-gray-500">No elections data yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface ButtonProps {
  election: Election & {
    positions: Array<
      Position & {
        candidates: Array<
          Candidate & {
            vote: Array<Vote>;
          }
        >;
      }
    >;
  };
}

function DialogButton({ election }: ButtonProps) {
  const [details, setDetails] = React.useState(false);
  return (
    <React.Fragment>
      <Button size="sm" variant="ghost" onClick={() => setDetails(true)}>
        View Results
      </Button>

      <FinalResultsDialog
        //@ts-ignore
        election={election}
        open={details}
        onOpenChange={setDetails}
      />
    </React.Fragment>
  );
}

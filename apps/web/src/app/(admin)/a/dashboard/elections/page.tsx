"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Calendar,
  ChevronRight,
  Loader2,
  Settings,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";

import type {
  Candidate,
  Election,
  ElectionCandidate,
  Position,
  Vote,
} from "../../../../../../../server/prisma/generated/client";
import { getStatusColor } from "./_lib";

export default function ElectionsPage() {
  const { data, isLoading, isError } = useQuery(
    trpc.election.get.all.queryOptions()
  );

  if (isLoading) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <Loader2 className="text-primary animate-spin" />
      </div>
    );
  }

  if (isError || !data) {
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
          <h2 className="text-2xl font-bold text-gray-900">
            Upcoming and Active Elections
          </h2>
          <p className="text-gray-600">
            Currently upcoming and active elections
          </p>
        </div>
      </div>
      <div className="grid gap-6">
        {data.map((election) => (
          <ElectionCard
            key={election.id}
            //@ts-ignore
            election={election}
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
        vote: Array<Vote>;
      }
    >;
    vote: Array<Vote>
  };
}

function ElectionCard({ election }: ElectionCardProps) {
  const router = useRouter();
  const qc = useQueryClient();

  const handleElectionClick = (electionId: string) => {
    router.push(`/a/dashboard/elections/${electionId}`);
  };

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

  return (
    <Card
      className="cursor-pointer"
      onClick={() => handleElectionClick(election.id)}
    >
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
            <ChevronRight className="h-5 w-5 text-gray-400" />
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
            <span>{election.vote.length} votes cast</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Settings className="h-4 w-4" />
            <span>{positions.length} positions</span>
          </div>
        </div>

        <div className="mt-4">
          <h4 className="mb-2 text-sm font-medium text-gray-900">Positions:</h4>
          <div className="flex flex-wrap gap-2">
            {positions.map((position) => (
              <Badge key={position.id} variant="outline" className="text-xs">
                {position.name} ({position.candidates.length} candidates)
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

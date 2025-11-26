"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Loader2, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";
import { UpdateElectionDialog } from "@/app/(org)/o/dashboard/elections/_components/update-election-form";

import { getStatusColor } from "../_lib";

interface PageProps {
  id: string;
}

export default function Page({ id }: PageProps) {
  const router = useRouter();

  const { data, isLoading, isError } = useQuery(
    trpc.election.get.id.queryOptions({ id })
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
      <div className="text-muted-foreground flex flex-col items-center justify-center p-6 text-center">
        <div className="text-lg font-medium">No data found</div>
        <p className="text-sm">Please check the ID or try again later.</p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mt-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>
      </div>
    );
  }

  const transformedElection = {
    ...data,
    positions: data.positions,
    electionCandidate: data.electionCandidate
      .filter((ec) => ec.position !== null)
      .map((ec) => ({
        ...ec,
        position: ec.position!,
        votes: ec.votes.map((v) => ({
          ...v,
          createdAt: (v as any).createdAt ? (v as any).createdAt : undefined,
        })),
      })),
  };

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          Back to Elections
        </Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{data.title}</CardTitle>
              <CardDescription className="mt-2">
                {data.description}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getStatusColor(data.status)}>
                {data.status}
              </Badge>
              {data.status === "UPCOMING" && (
                <UpdateElectionDialog
                  //@ts-ignore
                  election={transformedElection}
                  orgId={data.organizationId}
                />
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>Start: {format(new Date(data.startDate), "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>End: {format(new Date(data.endDate), "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.positions.length} positions</span>
            </div>
            {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.totalVotes} total votes</span>
            </div> */}
          </div>
        </CardContent>
      </Card>
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">
          Positions & Candidates
        </h2>
        {data.positions.map((position) => (
          <Card key={position.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{position.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {data.electionCandidate.filter(
                (ec) => ec.positionId === position.id
              ).length === 0 ? (
                <p className="py-4 text-center text-gray-500">
                  No candidates yet
                </p>
              ) : (
                <div className="grid gap-4">
                  {data.electionCandidate
                    .filter((ec) => ec.positionId === position.id)
                    .map(({ candidate }) => {
                      const maxLength = 100;
                      const text = candidate.bio;
                      const truncated =
                        text.length > maxLength
                          ? text.slice(0, maxLength) + "..."
                          : text;
                      return (
                        <div
                          key={candidate.id}
                          className="flex items-start justify-between rounded-lg border p-4"
                        >
                          <div className="space-y-2">
                            <h4 className="font-medium">{candidate.name}</h4>
                            <p className="text-muted-foreground mt-1 text-sm">
                              {truncated}
                            </p>
                            {/* {candidate.party && (
                          <Badge
                            variant="secondary"
                            className="bg-primary/10 text-primary hover:bg-primary/20 font-medium"
                          >
                            <MapPin className="mr-1 h-3 w-3" />
                            {candidate.party}
                          </Badge>
                        )} */}
                          </div>
                          {/* <div className="flex space-x-2">
                        <EditCandidateDialog data={candidate} />
                        <DeleteCandidateButton id={candidate.id} />
                      </div> */}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

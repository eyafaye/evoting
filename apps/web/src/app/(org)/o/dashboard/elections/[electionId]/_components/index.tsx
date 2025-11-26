"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Loader2, MapPin, Users } from "lucide-react";

import { useOrgStore } from "@/hooks/use-org-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { getStatusColor } from "../_lib";
import Restricted from "../../../_components/restricted";
import AddCandidate from "./add-candidate";
import DeleteCandidateButton from "./delete-candidate-button";

interface PageProps {
  id: string;
}

export default function Page({ id }: PageProps) {
  const router = useRouter();

  const { orgId, isAdmin } = useOrgStore();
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

  if (isError || !data || !orgId) {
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

  if (!isAdmin) {
    return <Restricted />;
  }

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
            <Badge className={getStatusColor(data.status)}>{data.status}</Badge>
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
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.totalVotes} total votes</span>
            </div>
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
                <CardTitle className="text-lg capitalize">
                  {position.name}
                </CardTitle>
                  {data.status === "UPCOMING" && (
                  <AddCandidate
                    position={position as any}
                    electionId={id}
                    orgId={orgId}
                    electionCandidates={data.electionCandidate}
                  />
                )}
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
                      const text = candidate.bio || "";
                      const truncated =
                        text.length > maxLength
                          ? text.slice(0, maxLength) + "..."
                          : text;
                      return (
                        <div
                          key={candidate.id}
                          className="flex items-start justify-between rounded-lg border p-4"
                        >
                          <div className="flex items-start space-x-4">
                            {candidate.imageUrl ? (
                              <img
                                src={`http://localhost:3000${candidate.imageUrl}`}
                                alt={`${candidate.name} photo`}
                                className="w-16 h-16 object-cover rounded-full border-2 border-gray-200 shadow-sm flex-shrink-0"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-blue-500 border-2 border-gray-200 shadow-sm flex items-center justify-center flex-shrink-0">
                                <span className="text-white font-bold text-lg">
                                  {candidate.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                            <div className="space-y-2 flex-1">
                              <h4 className="font-medium">{candidate.name}</h4>
                              <div className="text-sm">
                                <p>
                                  <span className="font-medium">Year:</span>{" "}
                                  {candidate.yearAndCourse}
                                </p>
                              </div>
                              <div className="text-sm">
                                <p>
                                  <span className="font-medium">Bio:</span>{" "}
                                  {truncated}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {data.status === "UPCOMING" && (
                              <DeleteCandidateButton
                                id={candidate.id}
                                electionId={id}
                                positionId={position.id}
                                orgId={orgId}
                              />
                            )}
                          </div>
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

"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";

import { columns } from "./_components/columns";

export default function Page() {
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

  const transformedData = data
  .filter(election => election.status !== "UPCOMING")
  .map(election => {
    const positionsMap: Record<string, any> = {};

    // Map positions to include candidates
    election.electionCandidate.forEach(ec => {
      if (!ec.position) return;
      if (!positionsMap[ec.position.id]) {
        positionsMap[ec.position.id] = {
          ...ec.position,
          candidates: [],
        };
      }
      if (ec.candidate) {
        positionsMap[ec.position.id].candidates.push({
          ...ec.candidate,
          createdAt: new Date(ec.candidate.createdAt),
          updatedAt: new Date(ec.candidate.updatedAt),
          vote: ec.votes.map(v => ({
              ...v,
              createdAt: new Date((v as any).createdAt),
            })),
        });
      }
    });

    return {
      ...election,
      createdAt: new Date(election.createdAt),
      updatedAt: new Date(election.updatedAt),
      positions: Object.values(positionsMap),
      organization: {
        ...election.organization,
        createdAt: new Date((election.organization as any).createdAt),
        updatedAt: new Date((election.organization as any).updatedAt),
      },
    };
  });


  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Election Results</h2>
          <p className="text-gray-600">Track Election Results</p>
        </div>
      </div>
      <DataTable
        columns={columns}
        //@ts-ignore
        data={transformedData}
        withSearch={false}
      />
    </div>
  );
}

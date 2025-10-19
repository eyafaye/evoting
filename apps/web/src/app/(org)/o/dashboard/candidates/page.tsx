"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { useOrgStore } from "@/hooks/use-org-store";
import { DataTable } from "@/components/data-table/data-table";

import Restricted from "../_components/restricted";
import { columns } from "./_components/columns";
import CreateCandidateDialog from "./_components/create-candidate-dialog";

export default function Page() {
  const { orgId, isAdmin } = useOrgStore();
  const { data, isLoading, isError } = useQuery(
    trpc.candidate.get.byOrganization.queryOptions(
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

  if (!isAdmin) {
    return <Restricted />;
  }

  const transformedData = data.map((user) => ({
    ...user,
    createdAt: new Date(user.createdAt),
    updatedAt: new Date(user.updatedAt),
  }));

  return (
    <div className="container w-full space-y-4">
      <h1 className="text-3xl font-semibold">Candidates</h1>
      <DataTable columns={columns} data={transformedData} withSearch={false}>
        <CreateCandidateDialog organizationId={orgId} />
      </DataTable>
    </div>
  );
}

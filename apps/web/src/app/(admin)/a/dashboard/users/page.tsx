"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";

import { columns } from "./_components/columns";
import CreateUserDialog from "./_components/create-user-dialog";

export default function Page() {
  const { data, isLoading, isError } = useQuery(
    trpc.user.get.all.queryOptions()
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

  const transformedData = data.map((user) => ({
    ...user,
    createdAt: new Date(user.createdAt),
    updatedAt: new Date(user.updatedAt),
    banExpires: user.banExpires ? new Date(user.banExpires) : null,
  }));

  return (
    <div className="container w-full space-y-4">
      <DataTable columns={columns} data={transformedData}>
        <CreateUserDialog />
      </DataTable>
    </div>
  );
}

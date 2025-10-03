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
import { DataTable } from "@/components/data-table/data-table";

import UpdateOrgDialog from "../../_components/update-org-dialog";
import { columns } from "./columns";

interface PageProps {
  id: string;
}

export default function Page({ id }: PageProps) {
  const router = useRouter();

  const { data, isLoading, isError } = useQuery(
    trpc.organization.get.id.queryOptions({ id })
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
          Back
        </Button>
      </div>
    );
  }

  const transformedData = data.candidates.map((candidate) => ({
    userId: candidate.userId,
    name: candidate.user.name,
    email: candidate.user.email,
    bio: candidate.bio,
    position: candidate.position.name,
    createdAt: new Date(candidate.createdAt),
    updatedAt: new Date(candidate.updatedAt),
  }));

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          Back
        </Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{data.name}</CardTitle>
              <CardDescription className="mt-2">
                {data.description}
              </CardDescription>
            </div>
            <UpdateOrgDialog organization={data} />
          </div>
        </CardHeader>
        {/* <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>Start: {format(data.startDate, "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>End: {format(data.endDate, "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.positions.length} positions</span>
            </div>
          </div>
        </CardContent> */}
      </Card>
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Candidates</h2>
        <DataTable columns={columns} data={transformedData} />
      </div>
    </div>
  );
}

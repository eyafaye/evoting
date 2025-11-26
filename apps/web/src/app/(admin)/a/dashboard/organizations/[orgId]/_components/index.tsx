"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table/data-table";

import UpdateOrgDialog from "../../_components/update-org-dialog";
import AddMembersDialog from "./add-members-dialog";
import { columns } from "./columns";
import { membersColumns } from "./members-column";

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

  const transformedData = data.elections.flatMap((election) =>
    election.electionCandidate.map((ec) => ({
      ...ec.candidate,
      electionId: election.id,
      position: ec.position ?? undefined,
      votes: ec.votes.map((v) => ({
        ...v,
        createdAt: new Date(v.createdAt),
      })),
      createdAt: new Date(ec.candidate.createdAt),
      updatedAt: new Date(ec.candidate.updatedAt),
    }))
  );

  const transformedMembersData = data.members.map((member) => ({
    ...member,
    joinedAt: new Date(member.joinedAt),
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
      </Card>

      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
        </TabsList>
        <TabsContent value="members">
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Members</h2>
              <AddMembersDialog organizationId={id} />
            </div>
            <DataTable
              columns={membersColumns}
              data={transformedMembersData}
              withSearch={false}
            />
          </div>
        </TabsContent>
        <TabsContent value="candidates">
          <div className="mt-2 space-y-2">
            <h2 className="text-xl font-bold text-gray-900">Candidates</h2>
            <DataTable
              columns={columns}
              data={transformedData}
              withSearch={false}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useOrgStore } from "@/hooks/use-org-store";
import { Card, CardContent } from "@/components/ui/card";

import { ElectionCard } from "./_components/election-card";

export default function VotePage() {
  const { data: session, isPending, error } = authClient.useSession();
  const qc = useQueryClient();
  const { orgId } = useOrgStore();

  const { data, isLoading, isError } = useQuery(
    trpc.election.get.byUserOrganization.queryOptions(
      { organizationId: orgId as any, userId: session?.user?.id as any },
      {
        enabled: !!orgId && !isPending && !!session?.user?.id,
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

  if (isError || !data || error) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <p className="text-destructive">Failed to load data</p>
      </div>
    );
  }

  return (
    <div className="container w-full space-y-4">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Available Elections
          </h1>
          <p className="mt-2 text-gray-600">
            Participate in active elections and make your voice heard
          </p>
        </div>

        <div className="grid gap-6">
          {data.map((election) => (
            <ElectionCard key={election.id} election={election as any} />
          ))}
        </div>

        {data.length === 0 && (
          <Card className="py-12 text-center">
            <CardContent>
              <p className="text-lg text-gray-500">
                No elections are currently available.
              </p>
              <p className="mt-2 text-gray-400">
                Check back later for upcoming elections.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

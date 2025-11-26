"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Loader2, Vote } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useOrgStore } from "@/hooks/use-org-store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";

export default function Home() {
  const { data: session, isPending, error } = authClient.useSession();
  const { orgId } = useOrgStore();

  const { data, isLoading, isError } = useQuery(
        trpc.election.get.byUserOrganization.queryOptions(
          { userId: session?.user?.id as any, organizationId: orgId as any },
          { enabled: !!session?.user && !!orgId }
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-400 via-blue-700 to-indigo-800 p-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="mb-4 flex items-center space-x-3">
            <div className="bg-muted-foreground rounded-lg p-2 backdrop-blur-sm">
              <Vote className="text-primary-foreground h-6 w-6" />
            </div>
            <div>
              <h1 className="text-primary-foreground text-3xl font-bold">
                Welcome back, {session?.user.name}
              </h1>
              <p className="text-primary-foreground mt-1 text-lg">
                Ready to make your voice heard?
              </p>
            </div>
          </div>
          <p className="text-primary-foreground max-w-2xl leading-relaxed">
            Participate in your university's democratic process and help shape
            the future of your campus community.
          </p>
        </div>
        <div className="absolute top-4 right-4 opacity-20">
          <div className="h-32 w-32 rounded-full border-2 border-yellow-200"></div>
        </div>
        <div className="absolute right-12 bottom-4 opacity-10">
          <div className="h-20 w-20 rounded-full bg-yellow-500"></div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Elections */}
        <Card className="group from-primary/10 to-primary/20 border-0 bg-gradient-to-br shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-primary flex items-center space-x-3">
              <div className="bg-primary/30 rounded-lg p-2">
                <Vote className="text-primary h-5 w-5" />
              </div>
              <span className="text-xl font-semibold">Active Elections</span>
            </CardTitle>
            <CardDescription className="text-primary text-base">
              Cast your vote in ongoing elections
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(() => {
              const allElections = (data as any).flatMap((org: any) => org.elections);
              const activeElections = allElections.filter(
                (election: any) => election.status === "ACTIVE"
              );
              const progress =
                allElections.length > 0
                  ? (activeElections.length / allElections.length) * 100
                  : 0;

              return (
                <>
                  <div className="flex items-baseline space-x-2">
                    <p className="text-primary text-4xl font-bold">
                      {activeElections.length}
                    </p>
                    <p className="text-primary font-medium">
                      Elections available
                    </p>
                  </div>
                  <div className="mt-4 h-2 w-full rounded-full bg-blue-200">
                    <div
                      className="h-2 rounded-full bg-blue-600 transition-all"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <p className="mt-2 text-sm text-blue-600">
                    {activeElections.length > 0
                      ? "Voting ongoing!"
                      : "No active elections right now"}
                  </p>
                </>
              );
            })()}
          </CardContent>
        </Card>

        {/* Completed Elections */}
        <Card className="group from-secondary/80 to-secondary border-0 bg-gradient-to-br shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-3">
              <div className="bg-card-foreground/10 rounded-lg p-2">
                <BarChart3 className="text-muted-foreground h-5 w-5" />
              </div>
              <span className="text-xl font-semibold">Election Results</span>
            </CardTitle>
            <CardDescription className="text-base">
              View results from completed elections
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(() => {
              const allElections = (data as any).flatMap((org: any) => org.elections);
              const completedElections = allElections.filter(
                (election: any) => election.status === "COMPLETED"
              );

              return (
                <>
                  <div className="flex items-baseline space-x-2">
                    <p className="text-4xl font-bold text-slate-800">
                      {completedElections.length}
                    </p>
                    <p className="font-medium text-slate-600">Past elections</p>
                  </div>
                  <div className="mt-4 flex space-x-1">
                    <div className="h-8 w-3 rounded bg-slate-300"></div>
                    <div className="h-6 w-3 rounded bg-slate-400"></div>
                    <div className="h-10 w-3 rounded bg-slate-500"></div>
                    <div className="h-4 w-3 rounded bg-slate-300"></div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {completedElections.length > 0
                      ? "Last updated recently"
                      : "No completed elections yet"}
                  </p>
                </>
              );
            })()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

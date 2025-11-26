"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import type { Session } from "better-auth";
import {
  BellIcon,
  Calendar,
  Loader2,
  TrendingUp,
  Users,
  Vote,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useOrgStore } from "@/hooks/use-org-store";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  Election,
  Organization,
  OrganizationMember,
} from "../../../../../../server/prisma/generated/client";

export default function Page() {
  const { data: session, isPending } = authClient.useSession();

  const { data, isLoading, isError } = useQuery(
    trpc.organization.get.byUser.queryOptions(
      { userId: session?.user.id },
      {
        enabled: !!session && !isPending,
      }
    )
  );

  if (isLoading || isPending) {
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
      <OrganizationDetails data={data} session={session} />
    </div>
  );
}

type SessionData = NonNullable<
  ReturnType<typeof authClient.useSession>["data"]
>;

interface OrganizationDetailsProps {
  data: Array<
    Omit<Organization, "createdAt" | "updatedAt"> & {
      createdAt: string;
      updatedAt: string;
      elections: Array<
        Omit<Election, "createdAt" | "updatedAt" | "startDate" | "endDate"> & {
          createdAt: string;
          updatedAt: string;
          startDate: string;
          endDate: string;
        }
      >;
      members: Array<
        Omit<OrganizationMember, "joinedAt"> & {
          joinedAt: string;
        }
      >;
    }
  >;
  session: SessionData | null;
}

function OrganizationDetails({ data, session }: OrganizationDetailsProps) {
  const { orgId, setOrgId, setIsAdmin } = useOrgStore();
  const defaultOrgId = orgId ?? data[0]?.id;

  const selectedOrg = React.useMemo(
    () => data.find((item) => item.id === defaultOrgId),
    [defaultOrgId, data, orgId]
  );

  const currentMember = selectedOrg?.members.find(
    (member) => member.userId === session?.user.id
  );

  const isAdmin = currentMember?.role === "ADMIN";

  React.useEffect(() => {
    if (session && selectedOrg) {
      setOrgId(selectedOrg.id);
      setIsAdmin(isAdmin);
    } else if (!session) {
      useOrgStore.getState().clearOrg();
    }
  }, [session, selectedOrg, isAdmin]);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card className="col-span-1 border-blue-500/40 bg-blue-500/20 md:col-span-2 lg:col-span-4">
        <CardHeader className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
                {selectedOrg?.name}{" "}
                <span className="text-muted-foreground/70 text-2xl font-normal md:text-3xl">
                  ({selectedOrg?.shortName})
                </span>
              </CardTitle>
              <CardDescription className="text-base leading-relaxed text-pretty">
                {selectedOrg?.description}
              </CardDescription>
            </div>
            <CardAction>
              <Select
                value={defaultOrgId}
                onValueChange={(value) => setOrgId(value)}
              >
                <SelectTrigger className="border-primary/30 bg-background/80 w-[200px] backdrop-blur-sm">
                  <SelectValue placeholder="Select Organization" />
                </SelectTrigger>
                <SelectContent>
                  {data.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardAction>
          </div>
        </CardHeader>
      </Card>
      {!isAdmin ? (
        <Empty className="col-span-1 md:col-span-2 lg:col-span-4">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BellIcon />
            </EmptyMedia>
            <EmptyTitle>Access Restricted</EmptyTitle>
            <EmptyDescription>
              You don’t have admin privileges in this organization.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <React.Fragment>
          <Card className="group hover:border-primary/30 transition-all duration-300 hover:shadow-lg md:col-span-1 lg:col-span-2">
            <CardHeader className="space-y-4">
              <div className="text-center items-center justify-between">
                <CardTitle className=" text-sm font-medium tracking-wide uppercase leading-none font-semibold">
                  Total Members
                </CardTitle>
                {/* <div className="bg-primary/10 text-primary group-hover:bg-primary/20 rounded-full p-2.5 transition-colors">
                  <Users className="h-5 w-5" />
                </div> */}
              </div>
              <div className="text-center items-baseline gap-2">
                <p className="text-foreground text-4xl font-bold tracking-tight">
                  {selectedOrg?.members?.length ?? 0}
                </p>
                {/* <TrendingUp className="h-5 w-5 text-green-500" /> */}
              </div>
            </CardHeader>
          </Card>
          <Card className="group hover:border-primary/30 transition-all duration-300 hover:shadow-lg md:col-span-1 lg:col-span-2">
            <CardHeader className="space-y-4">
              <div className="text-center items-center justify-between">
                <CardTitle className=" text-sm font-medium tracking-wide uppercase leading-none font-semibold">
                  Total Elections
                </CardTitle>
                {/* <div className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium tracking-wide uppercase">
                  <Vote className="h-5 w-5" />
                </div> */}
              </div>
              <div className="text-center items-baseline gap-2">
                <p className="text-foreground text-4xl font-bold tracking-tight">
                  {selectedOrg?.elections?.length ?? 0}
                </p>
              </div>
            </CardHeader>
          </Card>
          <Card className="col-span-1 md:col-span-2 lg:col-span-4">
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary rounded-lg p-2">
                  <Calendar className="h-5 w-5" />
                </div>
                <CardTitle className="text-2xl font-semibold">
                  Upcoming Elections
                </CardTitle>
              </div>
              {selectedOrg?.elections?.length &&
              selectedOrg.elections.some((e) => e.status === "UPCOMING") ? (
                <ul className="space-y-3">
                  {selectedOrg.elections
                    .filter((e) => e.status === "UPCOMING")
                    .map((election) => (
                      <li
                        key={election.id}
                        className="border-l-primary/50 bg-muted/30 hover:bg-muted/50 flex items-center justify-between rounded-lg border-l-4 p-4 transition-colors"
                      >
                        <div className="space-y-1">
                          <span className="text-foreground text-base font-semibold">
                            {election.title}
                          </span>
                          <p className="text-muted-foreground flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4" />
                            {new Date(election.startDate).toLocaleDateString(
                              "en-US",
                              {
                                weekday: "short",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>
                        <div className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium tracking-wide uppercase">
                          Upcoming
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <div className="bg-muted/30 flex flex-col items-center justify-center rounded-lg py-12">
                  <Calendar className="text-muted-foreground/50 mb-3 h-12 w-12" />
                  <p className="text-muted-foreground text-sm">
                    No upcoming elections scheduled
                  </p>
                </div>
              )}
            </CardHeader>
          </Card>
        </React.Fragment>
      )}
    </div>
  );
}

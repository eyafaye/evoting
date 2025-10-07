"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { useOrgStore } from "@/hooks/use-org-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import UserMenu from "@/components/user-menu";

import type { Organization } from "../../../../../../../server/prisma/generated/client";

export default function UserHeader() {
  const { data: session, isPending } = authClient.useSession();

  const { data, isLoading, isError } = useQuery(
    trpc.organization.get.byUser.queryOptions(
      { userId: session?.user.id },
      {
        enabled: !!session && !isPending,
      }
    )
  );

  return (
    <header className="bg-primary flex h-14 shrink-0 items-center gap-2">
      <div className="flex flex-1 items-center gap-2 px-3">
        <SidebarTrigger className="text-primary-foreground" />
        {isPending || isLoading ? (
          <Skeleton className="h-9 w-24" />
        ) : isError || !data ? (
          <p className="text-destructive">Failed to load data</p>
        ) : (
          <OrgSwitcher data={data} session={session} />
        )}
      </div>
      <div className="ml-auto px-3">
        <UserMenu />
      </div>
    </header>
  );
}

type SessionData = NonNullable<
  ReturnType<typeof authClient.useSession>["data"]
>;

interface OrgSwitcherProps {
  data: Array<
    Omit<Organization, "createdAt" | "updatedAt"> & {
      createdAt: string;
      updatedAt: string;
    }
  >;
  session: SessionData | null;
}

function OrgSwitcher({ data, session }: OrgSwitcherProps) {
  const { orgId, setOrgId } = useOrgStore();
  const defaultOrgId = orgId ?? data[0]?.id;

  React.useEffect(() => {
    if (session && !orgId && data.length > 0) {
      setOrgId(data[0].id);
    } else if (!session) {
      useOrgStore.getState().clearOrg();
    }
  }, [session]);

  return (
    <Select value={defaultOrgId} onValueChange={(value) => setOrgId(value)}>
      <SelectTrigger className="text-primary-foreground w-[180px] border-none">
        <SelectValue placeholder="Org" />
      </SelectTrigger>
      <SelectContent>
        {data.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

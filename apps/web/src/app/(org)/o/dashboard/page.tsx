"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Organization } from "../../../../../../server/prisma/generated/client";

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
      <OrganizationDetails data={data} />
    </div>
  );
}

interface OrganizationDetailsProps {
  data: Array<
    Omit<Organization, "createdAt" | "updatedAt"> & {
      createdAt: string;
      updatedAt: string;
    }
  >;
}

function OrganizationDetails({ data }: OrganizationDetailsProps) {
  const { orgId, setOrgId } = useOrgStore();
  const defaultOrgId = orgId ?? data[0]?.id;

  const selectedOrg = React.useMemo(
    () => data.find((item) => item.id === defaultOrgId),
    [defaultOrgId, data]
  );

  React.useEffect(() => {
    if (!orgId && data.length > 0) {
      setOrgId(data[0].id);
    }
  }, [orgId, data, setOrgId]);

  return (
    <div className="grid grid-cols-2 gap-3">
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="text-4xl">
            {selectedOrg?.name}{" "}
            <span className="text-muted-foreground">
              ({selectedOrg?.shortName})
            </span>
          </CardTitle>
          <CardDescription>{selectedOrg?.description}</CardDescription>
          <CardAction>
            <Select
              value={defaultOrgId}
              onValueChange={(value) => setOrgId(value)}
            >
              <SelectTrigger className="w-[180px]">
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
          </CardAction>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Total Candidates</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Total Elections</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}

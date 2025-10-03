"use client";

import React from "react";
import Link from "next/link";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import CreateOrgDialog from "./_components/create-org-dialog";
import UpdateOrgDialog from "./_components/update-org-dialog";

export default function OrganizationsPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery(
    trpc.organization.get.all.queryOptions()
  );

  const { mutateAsync, isPending } = useMutation(
    trpc.organization.update.mutationOptions()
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
  
  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Organization Management
          </h2>
          <p className="text-gray-600">
            Create and manage university organizations
          </p>
        </div>
        <CreateOrgDialog />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((organization) => (
          <Card key={organization.id} className="justify-between">
            <CardHeader>
              <CardTitle className="text-xl">
                {organization.name}{" "}
                <span className="text-muted-foreground">
                  ({organization.shortName})
                </span>
              </CardTitle>
              <CardDescription>{organization.description}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/a/dashboard/organizations/${organization.id}`}
              >
                View
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
      {data.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <p className="text-lg text-gray-500">
              No organizations created yet.
            </p>
            <p className="mt-2 text-gray-400">
              Create your first organization to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

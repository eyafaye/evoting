"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

import EditRuleDialog from "./_components/edit-rule-dialog";

export default function RulesPage() {
  const router = useRouter();
  const { data, isLoading, isError } = useQuery(trpc.rule.get.queryOptions());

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
    <div className="container w-full space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ChevronLeft />
          </Button>
          <h2 className="text-2xl font-bold text-gray-900">
            Rules and Regulations
          </h2>
        </div>
        <EditRuleDialog rule={data[0]} />
      </div>
      <Card>
        <CardHeader>
          <CardDescription className="text-foreground">
            {data[0].description}
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

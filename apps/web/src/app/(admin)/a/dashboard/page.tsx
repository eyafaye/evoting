"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
} from "recharts";

import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  votes: {
    label: "Votes",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export default function Page() {
  const { data: session, isPending } = authClient.useSession();

  const { data, isLoading, isError } = useQuery(
    trpc.dashboard.get.dashboardData.queryOptions()
  );

  if (isPending || isLoading) {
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

  // Prepare chart data (votes per election)
  const chartData = data.recentElections.map((e) => ({
    name: e.title,
    votes: e.positions.reduce(
      (acc, pos) => acc + pos.candidates.reduce((a, c) => a + c.vote.length, 0),
      0
    ),
  }));

  return (
    <div className="container w-full space-y-4">
      <h1 className="text-2xl font-semibold">Welcome, {session?.user.name}</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Elections</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.elections.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active Elections</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.elections.active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Votes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.votes.total}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts + Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        {/* Votes per Election Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Votes per Election</CardTitle>
            <CardDescription>Recent elections overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              className="h-[40vh] w-full max-w-full overflow-hidden"
              config={chartConfig}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar dataKey="votes" fill="var(--color-votes)" radius={8} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Elections */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Elections</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.recentElections.map((e) => (
              <div
                key={e.id}
                className="rounded-md border p-2 flex flex-col gap-1"
              >
                <p className="font-medium">{e.title}</p>
                <p className="text-sm text-muted-foreground">
                  {e.status} • {e.organization.shortName}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

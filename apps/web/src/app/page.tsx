"use client";

import { BarChart3, Vote } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";

export default async function Home() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <Loader />;
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-blue-700 to-indigo-800 p-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="mb-4 flex items-center space-x-3">
            <div className="rounded-lg bg-white/20 p-2 backdrop-blur-sm">
              <Vote className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">
                Welcome back, {session?.user.name}
              </h1>
              <p className="mt-1 text-lg text-blue-100">
                Ready to make your voice heard?
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="group border-0 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg transition-all duration-300 hover:from-blue-100 hover:to-blue-200 hover:shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-3 text-blue-900 transition-colors group-hover:text-blue-800">
              <div className="rounded-lg bg-blue-200 p-2 transition-colors group-hover:bg-blue-300">
                <Vote className="h-5 w-5 text-blue-700" />
              </div>
              <span className="text-xl font-semibold">Active Elections</span>
            </CardTitle>
            <CardDescription className="text-base text-blue-700">
              Cast your vote in ongoing elections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-2">
              <p className="text-4xl font-bold text-blue-800">2</p>
              <p className="font-medium text-blue-600">Elections available</p>
            </div>
            <div className="mt-4 h-2 w-full rounded-full bg-blue-200">
              <div className="h-2 w-3/4 rounded-full bg-blue-600"></div>
            </div>
            <p className="mt-2 text-sm text-blue-600">Voting ends in 3 days</p>
          </CardContent>
        </Card>

        <Card className="group border-0 bg-gradient-to-br from-slate-50 to-slate-100 shadow-lg transition-all duration-300 hover:from-slate-100 hover:to-slate-200 hover:shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-3 text-slate-900 transition-colors group-hover:text-slate-800">
              <div className="rounded-lg bg-slate-200 p-2 transition-colors group-hover:bg-slate-300">
                <BarChart3 className="h-5 w-5 text-slate-700" />
              </div>
              <span className="text-xl font-semibold">Election Results</span>
            </CardTitle>
            <CardDescription className="text-base text-slate-700">
              View results from completed elections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-2">
              <p className="text-4xl font-bold text-slate-800">3</p>
              <p className="font-medium text-slate-600">Past elections</p>
            </div>
            <div className="mt-4 flex space-x-1">
              <div className="h-8 w-3 rounded bg-slate-300"></div>
              <div className="h-6 w-3 rounded bg-slate-400"></div>
              <div className="h-10 w-3 rounded bg-slate-500"></div>
              <div className="h-4 w-3 rounded bg-slate-300"></div>
            </div>
            <p className="mt-2 text-sm text-slate-600">Last updated today</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

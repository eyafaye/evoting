"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Edit,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";

import { getStatusColor } from "../_lib";
import CreateCandidateDialog from "./create-candidate-dialog";

interface PageProps {
  id: string;
}

// Mock data based on schema
const mockElectionDetails = {
  "1": {
    id: "1",
    title: "Student Government Elections 2024",
    description: "Annual student government elections for all positions",
    startDate: new Date("2024-03-15"),
    endDate: new Date("2024-03-22"),
    status: "UPCOMING" as const,
    totalVotes: 0,
    positions: [
      {
        id: "1",
        name: "President",
        candidates: [
          {
            id: "1",
            name: "Alice Johnson",
            bio: "Senior Computer Science major with leadership experience",
          },
          {
            id: "2",
            name: "Bob Smith",
            bio: "Junior Business major, current class representative",
          },
          {
            id: "3",
            name: "Carol Davis",
            bio: "Senior Engineering major, debate team captain",
          },
        ],
      },
      {
        id: "2",
        name: "Vice President",
        candidates: [
          {
            id: "4",
            name: "David Wilson",
            bio: "Junior Political Science major",
          },
          {
            id: "5",
            name: "Emma Brown",
            bio: "Sophomore Communications major",
          },
        ],
      },
      {
        id: "3",
        name: "Secretary",
        candidates: [
          {
            id: "6",
            name: "Frank Miller",
            bio: "Senior English major with excellent writing skills",
          },
        ],
      },
      {
        id: "4",
        name: "Treasurer",
        candidates: [
          { id: "7", name: "Grace Lee", bio: "Junior Accounting major" },
          {
            id: "8",
            name: "Henry Taylor",
            bio: "Senior Finance major with internship experience",
          },
        ],
      },
    ],
  },
};

export default function Page({ id }: PageProps) {
  const router = useRouter();

  const { data, isLoading } = useQuery(
    trpc.election.get.id.queryOptions({ id })
  );

  if (isLoading) {
    return <Loader />;
  }

  if (!data) {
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
          Back to Elections
        </Button>
      </div>
    );
  }

  return (
    <div className="container w-full space-y-4">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          Back to Elections
        </Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{data.title}</CardTitle>
              <CardDescription className="mt-2">
                {data.description}
              </CardDescription>
            </div>
            <Badge className={getStatusColor(data.status)}>{data.status}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>Start: {format(data.startDate, "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>End: {format(data.endDate, "PPpp")}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.positions.length} positions</span>
            </div>
            {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{data.totalVotes} total votes</span>
            </div> */}
          </div>
        </CardContent>
      </Card>
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">
          Positions & Candidates
        </h2>
        {data.positions.map((position) => (
          <Card key={position.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{position.name}</CardTitle>
                <CreateCandidateDialog positionId={position.id} />
              </div>
            </CardHeader>
            <CardContent>
              {position.candidates.length === 0 ? (
                <p className="py-4 text-center text-gray-500">
                  No candidates yet
                </p>
              ) : (
                <div className="grid gap-4">
                  {position.candidates.map((candidate) => (
                    <div
                      key={candidate.id}
                      className="flex items-start justify-between rounded-lg border p-4"
                    >
                      <div className="space-y-2">
                        <h4 className="font-medium">{candidate.name}</h4>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {candidate.bio}
                        </p>
                        <Badge
                          variant="secondary"
                          className="bg-primary/10 text-primary hover:bg-primary/20 font-medium"
                        >
                          <MapPin className="mr-1 h-3 w-3" />
                          {candidate.party}
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

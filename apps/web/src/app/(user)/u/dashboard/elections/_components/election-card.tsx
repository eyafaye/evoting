"use client";

import Link from "next/link";
import { Calendar, Clock, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type {
  Election,
  Position,
  Vote,
} from "../../../../../../../../server/prisma/generated/client";

interface ElectionCardProps {
  election: Omit<
    Election,
    "createdAt" | "updatedAt" | "startDate" | "endDate"
  > & {
    positions: Array<Position>;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
    hasVotedAllPositions: boolean;
    hasVoted: boolean;
    vote: (Omit<Vote, "createdAt"> & { createdAt: string })[];
  };
}

export function ElectionCard({ election }: ElectionCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "upcoming":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "completed":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">{election.title}</CardTitle>
            <CardDescription>{election.description}</CardDescription>
          </div>
          <Badge className={getStatusColor(election.status)} variant="outline">
            {election.status.charAt(0).toUpperCase() + election.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 text-sm text-gray-600 md:grid-cols-3">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>
              {formatDate(election.startDate)} - {formatDate(election.endDate)}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>{election.vote.length} votes cast</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>{election.positions.length} positions</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {election.positions.map((position) => (
            <Badge key={position.id} variant="secondary" className="text-xs">
              {position.name}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          {election.hasVotedAllPositions ? (
            <div className="flex items-center space-x-2 text-green-600">
              <div className="h-2 w-2 rounded-full bg-green-600"></div>
              <span className="text-sm font-medium">Vote submitted</span>
            </div>
          ) : election.hasVoted ? (
            <div className="flex items-center space-x-2 text-yellow-600">
              <div className="h-2 w-2 rounded-full bg-yellow-600"></div>
              <span className="text-sm font-medium">Partially voted</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-gray-500">
              <div className="h-2 w-2 rounded-full bg-gray-400"></div>
              <span className="text-sm">Not voted yet</span>
            </div>
          )}

          {election.status === "ACTIVE" && (
            <Button variant="default" asChild>
              <Link href={`/u/dashboard/elections/${election.id}`}>
                {election.hasVotedAllPositions ? "View Vote" : "Vote Now"}
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

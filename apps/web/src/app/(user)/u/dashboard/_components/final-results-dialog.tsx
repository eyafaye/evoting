"use client";

import type React from "react";
import { Award, BarChart3, CheckCircle, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";

import type {
  Candidate,
  Election,
  Position,
  Vote,
} from "../../../../../../../server/prisma/generated/client";

interface FinalResultsDialogProps {
  election: Election & {
    positions: Array<
      Position & {
        candidates: Array<
          Candidate & {
            vote: Array<Vote>;
          }
        >;
      }
    >;
  };
  open: boolean;
  onOpenChange: (state: boolean) => void;
  menuTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export default function FinalResultsDialog({
  election,
  open,
  onOpenChange,
  menuTriggerRef,
}: FinalResultsDialogProps) {
  const totalVotes = election.totalVotes;
  const eligibleVoters = election.positions.reduce(
    (acc, pos) => acc + pos.candidates.length,
    0
  );
  const turnoutRate =
    eligibleVoters === 0 ? 0 : ((totalVotes / eligibleVoters) * 100).toFixed(1);

  const getWinner = (
    position: Position & {
      candidates: Array<Candidate & { vote: Array<Vote> }>;
    }
  ) => {
    if (position.candidates.length === 0) return null;
    return position.candidates.reduce((prev, current) =>
      current.vote.length > prev.vote.length ? current : prev
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[90vw]" finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>Final Election Results</DialogTitle>
          <DialogDescription>
            Complete results and winner announcements
          </DialogDescription>
        </DialogHeader>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-xl">{election.title}</CardTitle>
                <CardDescription>
                  Voting has concluded - final results are now available
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className="border-green-200 bg-green-100 text-green-800"
                  variant="outline"
                >
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Completed
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center space-x-3 rounded-lg bg-blue-50 p-4">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {election.totalVotes}
                    </p>
                    <p className="text-sm text-blue-700">Total Votes</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 rounded-lg bg-green-50 p-4">
                  <Users className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {eligibleVoters}
                    </p>
                    <p className="text-sm text-green-700">Eligible Voters</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 rounded-lg bg-purple-50 p-4">
                  <Award className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold text-purple-600">
                      {turnoutRate}%
                    </p>
                    <p className="text-sm text-purple-700">Final Turnout</p>
                  </div>
                </div>
              </div>
            </div>
            <ScrollArea className="h-[50vh]">
              {election.positions.map((position) => {
                const winner = getWinner(position);
                return (
                  <div key={position.name} className="space-y-4 pr-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {position.name}
                      </h3>
                      {winner && (
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Award className="mr-1 h-3 w-3" />
                          Winner
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-3">
                      {position.candidates
                        .sort((a, b) => b.vote.length - a.vote.length)
                        .map((candidate, index) => {
                          const totalVotesForPosition =
                            position.candidates.reduce(
                              (sum, candidate) => sum + candidate.vote.length,
                              0
                            );

                          const percentage =
                            totalVotesForPosition === 0
                              ? 0
                              : (candidate.vote.length /
                                  totalVotesForPosition) *
                                100;

                          const isWinner = winner?.id === candidate.id;

                          return (
                            <div
                              key={candidate.name}
                              className={`space-y-2 rounded-lg p-3 ${isWinner ? "bg-yellow-50" : "bg-gray-50"}`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${
                                      index === 0
                                        ? "bg-yellow-500"
                                        : index === 1
                                          ? "bg-gray-400"
                                          : index === 2
                                            ? "bg-orange-600"
                                            : "bg-gray-300"
                                    }`}
                                  >
                                    {index + 1}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-900">
                                      {candidate.name}
                                      {isWinner && (
                                        <span className="ml-2 text-yellow-600">
                                          ✓
                                        </span>
                                      )}
                                    </p>
                                    {candidate.bio && (
                                      <p className="text-sm text-gray-500">
                                        {candidate.bio}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-gray-900">
                                    {candidate.vote.length} votes
                                  </p>
                                  <p className="text-sm font-medium text-gray-600">
                                    {percentage.toFixed(1)}%
                                  </p>
                                </div>
                              </div>
                              <Progress value={percentage} className="h-2" />
                            </div>
                          );
                        })}
                    </div>
                  </div>
                );
              })}
            </ScrollArea>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}

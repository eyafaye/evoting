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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type {
  Candidate,
  Election,
  ElectionCandidate,
  Organization,
  OrganizationMember,
  Position,
  Vote,
} from "../../../../../../../server/prisma/generated/client";

interface FinalResultsDialogProps {
  election: Election & {
    electionCandidate: Array<
      ElectionCandidate & {
        position: Position;
        candidate: Candidate;
        votes: Array<Vote>;
      }
    >;
    positions: Array<Position>;
    organization: Organization & {
      members: Array<OrganizationMember>;
    };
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
  const eligibleVoters = election.organization.members.length;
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

  const positionsWithCandidates = election.positions.map((position) => {
    const candidatesForPosition = election.electionCandidate
      .filter((ec) => ec.position.id === position.id)
      .map((ec) => ({
        ...ec.candidate,
        vote: ec.votes,
      }));

    return {
      ...position,
      candidates: candidatesForPosition,
    };
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl" finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>Final Election Results</DialogTitle>
          <DialogDescription>Winners announced</DialogDescription>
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
          <CardContent className="space-y-6">
            {/* <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex items-center space-x-3 rounded-lg bg-blue-50 p-4">
                <BarChart3 className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-blue-600">{election.totalVotes}</p>
                  <p className="text-sm text-blue-700">Total Votes</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 rounded-lg bg-green-50 p-4">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-600">{eligibleVoters}</p>
                  <p className="text-sm text-green-700">Eligible Voters</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 rounded-lg bg-purple-50 p-4">
                <Award className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold text-purple-600">{turnoutRate}%</p>
                  <p className="text-sm text-purple-700">Final Turnout</p>
                </div>
              </div>
            </div> */}

            <ScrollArea className="h-80">
              <div className="space-y-4 pr-4">
                {positionsWithCandidates.map((position) => {
                  const winner = getWinner(position);
                  const totalVotesForPosition = position.candidates.reduce(
                    (sum, candidate) => sum + candidate.vote.length,
                    0
                  );
                  const winnerPercentage =
                    totalVotesForPosition === 0
                      ? 0
                      : (winner!.vote.length / totalVotesForPosition) * 100;

                  return (
                    <div
                      key={position.name}
                      className="space-y-2 rounded-lg bg-yellow-50 p-4"
                    >
                      <p className="text-sm font-medium text-gray-600">
                        {position.name}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-lg font-bold text-white">
                            👑
                          </div>
                          <div>
                            <p className="text-lg font-bold text-gray-900">
                              {winner?.name}
                            </p>
                            {winner?.bio && (
                              <p className="text-sm text-gray-600">
                                {winner.bio}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-yellow-600">
                            {winner?.vote.length}
                          </p>
                          <p className="text-sm text-gray-600">
                            {winnerPercentage.toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}

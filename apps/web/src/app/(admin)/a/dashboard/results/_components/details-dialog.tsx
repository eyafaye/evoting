"use client";

import React from "react";
import { AlertCircle, BarChart3, Clock, Download, TrendingUp, Users } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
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
  ElectionCandidate,
  Organization,
  OrganizationMember,
  Position,
  User,
  Vote,
} from "../../../../../../../../server/prisma/generated/client";

interface DetailsDialogProps {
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
    vote: Array<Vote>;
  };
  open: boolean;
  onOpenChange: (state: boolean) => void;
  menuTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export default function DetailsDialog({
  election,
  open,
  onOpenChange,
  menuTriggerRef,
}: DetailsDialogProps) {
  console.log(election)
  const totalVotes = election.vote.length;
  const eligibleVoters = election.organization.members.length;
  const turnoutRate =
    eligibleVoters === 0 ? 0 : ((totalVotes / eligibleVoters) * 100).toFixed(1);

  const handleDownloadPDF = () => {
    // Create PDF content
    const printContent = `
      <html>
        <head>
          <title>Election Results - ${election.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .election-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .election-info { margin-bottom: 20px; }
            .position { margin-bottom: 20px; border: 1px solid #ccc; padding: 15px; }
            .position-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
            .candidate { margin-bottom: 10px; padding: 10px; border: 1px solid #eee; }
            .candidate-name { font-weight: bold; }
            .candidate-info { margin-top: 5px; font-size: 12px; }
            .stats { margin-top: 20px; display: flex; justify-content: space-around; }
            .stat { text-align: center; }
            .stat-number { font-size: 24px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="election-title">${election.title}</div>
            <div class="election-info">
              <p><strong>Description:</strong> ${election.description}</p>
              <p><strong>Status:</strong> ${election.status}</p>
              <p><strong>Start Date:</strong> ${new Date(election.startDate).toLocaleDateString()}</p>
              <p><strong>End Date:</strong> ${new Date(election.endDate).toLocaleDateString()}</p>
              <p><strong>Organization:</strong> ${election.organization.name}</p>
            </div>
          </div>

          <div class="stats">
            <div class="stat">
              <div class="stat-number">${totalVotes}</div>
              <div>Total Votes</div>
            </div>
            <div class="stat">
              <div class="stat-number">${eligibleVoters}</div>
              <div>Eligible Voters</div>
            </div>
            <div class="stat">
              <div class="stat-number">${turnoutRate}%</div>
              <div>Turnout Rate</div>
            </div>
          </div>

          ${election.positions.map(position => {
            const candidatesForPosition = election.electionCandidate.filter(
              ec => ec.positionId === position.id
            );
            const totalVotesForPosition = candidatesForPosition.reduce(
              (sum, ec) => sum + ec.votes.length,
              0
            );

            return `
              <div class="position">
                <div class="position-title">${position.name}</div>
                ${candidatesForPosition.map((ec, index) => {
                  const { candidate, votes } = ec;
                  const percentage = totalVotesForPosition === 0
                    ? 0
                    : (votes.length / totalVotesForPosition) * 100;

                  return `
                    <div class="candidate">
                      <div class="candidate-name">${index + 1}. ${candidate.name}</div>
                      <div class="candidate-info">
                        Student ID: ${candidate.studentId}<br>
                        Year & Course: ${candidate.yearAndCourse}<br>
                        Contact: ${candidate.contact}<br>
                        Votes: ${votes.length} (${percentage.toFixed(1)}%)
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          }).join('')}
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[90vw]" finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>Election Data</DialogTitle>
          <DialogDescription>View election data and results</DialogDescription>
          {election.status === "COMPLETED" && (
            <Button onClick={handleDownloadPDF} className="ml-auto">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          )}
        </DialogHeader>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-xl">{election.title}</CardTitle>
                <CardDescription>
                  {election.status === "ACTIVE"
                    ? "Live results - voting in progress"
                    : "Final results"}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    election.status === "ACTIVE"
                      ? "border-green-200 bg-green-100 text-green-800"
                      : "border-gray-200 bg-gray-100 text-gray-800"
                  }
                  variant="outline"
                >
                  {election.status}
                </Badge>
                {election.status === "ACTIVE" && (
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Clock className="h-4 w-4" />
                    <span>
                      Ends: {new Date(election.endDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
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
                      {totalVotes}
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
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold text-purple-600">
                      {turnoutRate}%
                    </p>
                    <p className="text-sm text-purple-700">Turnout Rate</p>
                  </div>
                </div>
              </div>
              {election.status === "ACTIVE" && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    These are live results. Final results will be available
                    after voting ends on{" "}
                    {new Date(election.endDate).toLocaleDateString()}.
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <ScrollArea className="h-[50vh]">
              {election.positions.map((position) => {
                const candidatesForPosition = election.electionCandidate.filter(
                  (ec) => ec.positionId === position.id
                );

                const totalVotesForPosition = candidatesForPosition.reduce(
                  (sum, ec) => sum + ec.votes.length,
                  0
                );

                return (
                  <div key={position.id} className="mb-4 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {position.name}
                    </h3>

                    <div className="space-y-3">
                      {candidatesForPosition.map((ec, index) => {
                        const { candidate, votes } = ec;
                        const percentage =
                          totalVotesForPosition === 0
                            ? null
                            : (votes.length / totalVotesForPosition) * 100;

                        return (
                          <div key={candidate.id} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold text-white ${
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
                                  <p className="font-medium text-gray-900">
                                    {candidate.name}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">
                                  {votes.length} votes
                                </p>
                                <p className="text-sm text-gray-500">
                                  {percentage !== null
                                    ? `${percentage.toFixed(1)}%`
                                    : "No votes yet"}
                                </p>
                              </div>
                            </div>
                            {percentage !== null && (
                              <Progress value={percentage} className="h-2" />
                            )}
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

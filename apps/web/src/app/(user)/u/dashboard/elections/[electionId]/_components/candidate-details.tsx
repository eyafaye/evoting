"use client";

import React from "react";
import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import type {
  Candidate,
  Position,
} from "../../../../../../../../../server/prisma/generated/client";

type CandidateWithStringDates = Omit<Candidate, "createdAt" | "updatedAt"> & {
  position: Position | null;
  createdAt: string;
  updatedAt: string;
};

interface CandidateDetailsProps {
  candidate: CandidateWithStringDates;
}

export default function CandidateDetails({ candidate }: CandidateDetailsProps) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline">View Details</Button>} />
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{candidate.name}</DialogTitle>
          <DialogDescription>Candidate ID: {candidate.id}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {candidate.bio && (
            <Card className="bg-muted/50 p-4">
              <h3 className="text-muted-foreground text-sm font-semibold">
                Bio
              </h3>
              <div className="max-h-40 overflow-y-auto">
                <p className="text-sm leading-relaxed">{candidate.bio}</p>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Student ID
              </label>
              <p className="text-sm font-medium">{candidate.studentId}</p>
            </div>

            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Year & Course
              </label>
              <p className="text-sm font-medium">{candidate.yearAndCourse}</p>
            </div>

            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Contact
              </label>
              <p className="text-sm font-medium break-all">
                {candidate.contact}
              </p>
            </div>

            {candidate.position && (
              <div className="space-y-1">
                <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Position
                </label>
                <p className="text-sm font-medium break-all">
                  {candidate.position.name}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

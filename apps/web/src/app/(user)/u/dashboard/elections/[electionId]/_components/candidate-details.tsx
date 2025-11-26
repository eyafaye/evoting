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
        <div className="space-y-6">
          <div className="flex justify-center">
            {candidate.imageUrl ? (
              <img
                src={`http://localhost:3000${candidate.imageUrl}`}
                alt={`${candidate.name} photo`}
                className="w-48 h-48 object-cover rounded-full border-4 border-gray-200 shadow-lg"
              />
            ) : (
              <div className="w-48 h-48 rounded-full bg-blue-500 border-4 border-gray-200 shadow-lg flex items-center justify-center">
                <span className="text-white font-bold text-6xl">
                  {candidate.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">{candidate.name}</h2>
            <p className="text-muted-foreground">Candidate ID: {candidate.id}</p>
          </div>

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


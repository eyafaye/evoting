"use client";

import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";

import type {
  Candidate,
  Position,
  User,
} from "../../../../../../../../../server/prisma/generated/client";
import CandidateDetails from "./candidate-details";

type CandidateWithStringDates = Omit<Candidate, "createdAt" | "updatedAt"> & {
  position: Position | null;
  createdAt: string;
  updatedAt: string;
};

interface CandidateCardProps {
  candidate: CandidateWithStringDates;
  isSelected?: boolean;
  disabled?: boolean;
}

export function CandidateCard({
  candidate,
  isSelected = false,
  disabled = false,
}: CandidateCardProps) {
  const maxLength = 200;
  const text = candidate.bio;
  const truncated =
    text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  return (
    <div
      key={candidate.id}
      className={`rounded-lg border-2 p-4 transition-all ${
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-gray-300"
      } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
    >
      <div className="flex items-start space-x-4">
        <div className="flex w-full min-w-0 items-center space-x-3">
          <RadioGroupItem
            value={candidate.id}
            id={`${candidate.position?.name}-${candidate.id}`}
            className="h-6 w-6 border-2 border-gray-400"
          />
          <div className="w-full flex-1">
            <Label
              htmlFor={`${candidate.position?.name}-${candidate.id}`}
              className="w-full cursor-pointer"
            >
              <div className="w-full space-y-2">
                <div className="w-full">
                  <div className="flex w-full items-center justify-between">
                    <h4 className="text-lg font-bold tracking-wide text-gray-900 uppercase">
                      {candidate.name}
                    </h4>
                    <CandidateDetails candidate={candidate} />
                  </div>
                  <p className="mt-2 text-sm break-all text-gray-700 italic">
                    {truncated}
                  </p>
                </div>
                <div className="mt-2 text-sm text-gray-700">
                  <p>
                    <span className="font-semibold">Candidate Info:</span>
                  </p>
                  <p>Email: {candidate.name}</p>
                  <p>School ID: {candidate.studentId}</p>
                  <p>Year: {candidate.yearAndCourse}</p>
                </div>
              </div>
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}

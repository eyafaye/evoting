"use client";

import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";

import type {
  Candidate,
  Position,
  User,
} from "../../../../../../../../../server/prisma/generated/client";

type CandidateWithStringDates = Omit<Candidate, "createdAt" | "updatedAt"> & {
  position: Position;
  user: User;
  createdAt: string;
  updatedAt: string;
};

interface CandidateCardProps {
  candidate: CandidateWithStringDates;
  isSelected?: boolean;
  disabled?: boolean;
}

export function CandidateCard({ candidate, isSelected = false, disabled = false }: CandidateCardProps) {
  return (
    <div
      key={candidate.id}
      className={`rounded-lg border-2 p-4 transition-all ${
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-gray-300"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <div className="flex items-start space-x-4">
        <div className="flex min-w-0 items-center space-x-3">
          <RadioGroupItem
            value={candidate.id}
            id={`${candidate.position.name}-${candidate.id}`}
            className="h-6 w-6 border-2 border-gray-400"
          />
          <div className="flex-1">
            <Label
              htmlFor={`${candidate.position.name}-${candidate.id}`}
              className="cursor-pointer"
            >
              <div className="space-y-2">
                <div>
                  <h4 className="text-lg font-bold tracking-wide text-gray-900 uppercase">
                    {candidate.name}
                  </h4>
                  {candidate.party && (
                    <p className="text-sm font-medium text-gray-600">
                      {candidate.party}
                    </p>
                  )}
                  <p className="text-sm text-gray-700 mt-2">
                    {candidate.bio}
                  </p>
                </div>
                {candidate.user && (
                  <div className="text-sm text-gray-700 mt-2">
                    <p><span className="font-medium">Student Info:</span></p>
                    <p>Email: {candidate.user.email}</p>
                    {candidate.user.schoolId && (
                      <p>School ID: {candidate.user.schoolId}</p>
                    )}
                    {candidate.user.year && (
                      <p>Year: {candidate.user.year}</p>
                    )}
                    {candidate.user.section && (
                      <p>Section: {candidate.user.section}</p>
                    )}
                  </div>
                )}
              </div>
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}

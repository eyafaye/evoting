"use client";

import { Award, GraduationCap } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  Candidate,
  Position,
  User,
} from "../../../../../../../../../server/prisma/generated/client";

type CandidateWithStringDates = Omit<Candidate, "createdAt" | "updatedAt"> & {
  user: Omit<User, "createdAt" | "updatedAt">;
  position: Omit<Position, "createdAt" | "updatedAt">;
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
  isSelected,
  disabled,
}: CandidateCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-all ${
        isSelected
          ? "border-blue-200 bg-blue-50 ring-2 ring-blue-500"
          : "border-gray-200 hover:shadow-md"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      // onClick={() => !disabled && onSelect(candidate.id)}
    >
      <CardHeader>
        <div className="flex items-start space-x-4">
          {/* <Avatar className="h-16 w-16">
            <AvatarImage
              src={candidate.image || "/placeholder.svg"}
              alt={candidate.name}
            />
            <AvatarFallback className="bg-blue-100 text-lg text-blue-600">
              {candidate.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar> */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{candidate.user.name}</CardTitle>
              {isSelected && (
                <Badge className="bg-blue-600 text-white">Selected</Badge>
              )}
            </div>
            <CardDescription className="text-base font-medium text-blue-600">
              {candidate.position.name}
            </CardDescription>
            {/* {candidate.party && (
              <Badge variant="outline" className="w-fit">
                {candidate.party}
              </Badge>
            )} */}
          </div>
        </div>
      </CardHeader>
      {/* <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2 text-gray-600">
            <GraduationCap className="h-4 w-4" />
            <span>
              {candidate.year} - {candidate.major}
            </span>
          </div>
          {candidate.gpa && (
            <div className="flex items-center space-x-2 text-gray-600">
              <Award className="h-4 w-4" />
              <span>GPA: {candidate.gpa}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Platform</h4>
          <p className="line-clamp-3 text-sm text-gray-600">
            {candidate.platform}
          </p>
        </div>

        {candidate.experience.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Experience</h4>
            <div className="flex flex-wrap gap-1">
              {candidate.experience.slice(0, 3).map((exp, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {exp}
                </Badge>
              ))}
              {candidate.experience.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{candidate.experience.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        <Button
          variant={isSelected ? "default" : "outline"}
          className={`w-full ${isSelected ? "bg-blue-600 hover:bg-blue-700" : ""}`}
          disabled={disabled}
        >
          {isSelected ? "Selected" : "Select Candidate"}
        </Button>
      </CardContent> */}
    </Card>
  );
}

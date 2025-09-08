"use client";

import React from "react";

import { Card, CardContent } from "@/components/ui/card";

import { ElectionCard, type Election } from "./_components/election-card";

const mockElections: Election[] = [
  {
    id: "1",
    title: "Student Government Elections 2024",
    description:
      "Annual elections for student government positions including President, Vice President, and Secretary.",
    startDate: "2024-03-01",
    endDate: "2024-03-07",
    status: "active",
    totalVotes: 342,
    hasVoted: false,
    positions: ["President", "Vice President", "Secretary"],
  },
  {
    id: "2",
    title: "Homecoming Court Selection",
    description:
      "Vote for your favorite candidates for Homecoming King and Queen.",
    startDate: "2024-02-15",
    endDate: "2024-02-22",
    status: "active",
    totalVotes: 156,
    hasVoted: true,
    positions: ["Homecoming King", "Homecoming Queen"],
  },
];

const mockCandidates: Record<string, Candidate[]> = {
  "1": [
    {
      id: "1",
      name: "Sarah Johnson",
      position: "President",
      party: "Progressive Student Alliance",
      year: "Junior",
      major: "Political Science",
      gpa: 3.8,
      platform:
        "Focused on improving campus sustainability, expanding mental health resources, and increasing student involvement in university decisions.",
      experience: [
        "Student Senate",
        "Environmental Club President",
        "Peer Mentor",
      ],
      image: "/professional-student-portrait.png",
    },
    {
      id: "2",
      name: "Michael Chen",
      position: "President",
      party: "United Students",
      year: "Senior",
      major: "Business Administration",
      gpa: 3.9,
      platform:
        "Committed to enhancing campus facilities, supporting student entrepreneurship, and bridging the gap between students and administration.",
      experience: [
        "Business Club VP",
        "Orientation Leader",
        "Intramural Sports Coordinator",
      ],
      image: "/professional-student-portrait.png",
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      position: "Vice President",
      party: "Progressive Student Alliance",
      year: "Sophomore",
      major: "Communications",
      gpa: 3.7,
      platform:
        "Dedicated to improving campus diversity initiatives, expanding study abroad programs, and enhancing student media.",
      experience: [
        "Student Newspaper Editor",
        "Diversity Committee",
        "Study Abroad Ambassador",
      ],
      image: "/professional-student-portrait.png",
    },
  ],
};

export default function VotePage() {
  
  return (
    <main className="w-full">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Available Elections
          </h1>
          <p className="mt-2 text-gray-600">
            Participate in active elections and make your voice heard
          </p>
        </div>

        <div className="grid gap-6">
          {mockElections.map((election) => (
            <ElectionCard
              key={election.id}
              election={election}
            />
          ))}
        </div>

        {mockElections.length === 0 && (
          <Card className="py-12 text-center">
            <CardContent>
              <p className="text-lg text-gray-500">
                No elections are currently available.
              </p>
              <p className="mt-2 text-gray-400">
                Check back later for upcoming elections.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}

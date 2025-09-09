"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { is } from "zod/v4/locales";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader";
import { CandidateCard } from "./candidate-card";

interface MainProps {
  id: string;
}

export default function Main({ id }: MainProps) {
  const router = useRouter();

  const { data, isLoading } = useQuery(
    trpc.election.get.id.queryOptions({ id })
  );

  if (isLoading) {
    return <Loader />;
  }

  if (data === null) {
    <div className="text-muted-foreground flex flex-col items-center justify-center p-6 text-center">
      <div className="text-lg font-medium">No data found</div>
      <p className="text-sm">Please check the ID or try again later.</p>
    </div>;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Elections</span>
        </Button>
      </div>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{data?.title}</h1>
          <p className="mt-2 text-gray-600">{data?.description}</p>
          <div className="mt-4 flex items-center space-x-4">
            <Badge className="bg-green-100 text-green-800">Active</Badge>
            <span className="text-sm text-gray-500">Ends: {data?.endDate}</span>
          </div>
        </div>
        {data?.positions.map((position) => (
          <Card key={position.id}>
            <CardHeader>
              <CardTitle className="text-xl">{position.name}</CardTitle>
              <CardDescription>
                Select one candidate for this position
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {position.candidates.map((candidate) => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    // isSelected={selectedCandidates[position] === candidate.id}
                    // onSelect={() =>
                    //   handleCandidateSelect(candidate.id, position)
                    // }
                    // disabled={isSubmitting}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">
              Review Your Selections
            </CardTitle>
          </CardHeader>
          {/* <CardContent className="space-y-3">
            {selectedElection.positions.map((position) => (
              <div key={position} className="flex items-center justify-between">
                <span className="font-medium">{position}:</span>
                <span className="text-blue-600">
                  {selectedCandidates[position]
                    ? getCandidatesForPosition(position).find(
                        (c) => c.id === selectedCandidates[position]
                      )?.name
                    : "No selection"}
                </span>
              </div>
            ))}

            <div className="border-t border-blue-200 pt-4">
              <Button
                onClick={handleSubmitVote}
                disabled={!canSubmitVote() || isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting ? "Submitting Vote..." : "Submit Vote"}
              </Button>
            </div>
          </CardContent> */}
        </Card>
      </div>
    </main>
  );
}

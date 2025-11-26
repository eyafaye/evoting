"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { AlertCircle, ArrowLeft, Loader2, Vote } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { useOrgStore } from "@/hooks/use-org-store";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import Loader from "@/components/loader";

import { CandidateCard } from "./candidate-card";
import VoteConfirmationDialog from "./vote-confirmation-dialog";

interface PageProps {
  id: string;
}

export default function Page({ id }: PageProps) {
  const qc = useQueryClient();
  const router = useRouter();
  const { orgId } = useOrgStore();
  const { data: session, isPending } = authClient.useSession();
  const [selectedCandidates, setSelectedCandidates] = useState<
    Record<string, string>
  >({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  const {
    data: election,
    isLoading,
    isError,
  } = useQuery(trpc.election.get.id.queryOptions({ id }));

  const { mutateAsync: submitVote, isPending: isSubmittingVote } = useMutation(
    trpc.vote.submit.mutationOptions()
  );

  const hasVoted =
    session?.user?.id &&
    election?.vote.some((vote) => vote.userId === session.user.id);

  const { data: userVotes } = useQuery(
    trpc.vote.getByUser.queryOptions(
      { electionId: id },
      { enabled: !!session?.user && !!hasVoted }
    )
  );

  const handleCandidateSelect = (positionId: string, candidateId: string) => {
    setSelectedCandidates((prev) => ({
      ...prev,
      [positionId]: candidateId,
    }));
  };

  const canSubmitVote = () => {
    if (!election) return false;
    return election.positions.every(
      (position) => selectedCandidates[position.id]
    );
  };

  const handleSubmitVote = () => {
    if (!canSubmitVote() || !election) return;
    setShowConfirmation(true);
  };

  const handleConfirmVote = async () => {
    if (!election) return;

    const votes = Object.entries(selectedCandidates).map(
      ([positionId, candidateId]) => ({
        positionId,
        candidateId,
      })
    );

    await submitVote(
      {
        electionId: election.id,
        votes,
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({
            queryKey: trpc.election.get.id.queryKey(),
          });
          toast.success("Vote submitted successfully!");
          setShowConfirmation(false);
          router.push("/u/dashboard/elections");
        },
        onError: (error: any) => {
          toast.error(error.message || "Failed to submit vote");
          setShowConfirmation(false);
        },
      }
    );
  };

  const getCandidatesForPosition = (positionId: string) => {
    if (!election) return [];
    const position = election.positions.find((p) => p.id === positionId);
    if (!position) return [];

    return election.electionCandidate
      .filter((ec) => ec.position?.id === positionId && ec.candidate)
      .map((ec) => ({
        ...ec.candidate,
        position: ec.position,
        createdAt: ec.candidate.createdAt.toString(),
        updatedAt: ec.candidate.updatedAt.toString(),
      }));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <Loader2 className="text-primary animate-spin" />
      </div>
    );
  }

  if (!election || election.organizationId !== orgId || isError) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center p-6 text-center">
        <div className="text-lg font-medium">No data found</div>
        <p className="text-sm">Please check the ID or try again later.</p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mt-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center p-6 text-center">
        <div className="text-lg font-medium">Authentication Required</div>
        <p className="text-sm">Please log in to vote in this election.</p>
        <Button
          variant="outline"
          onClick={() => router.push("/login")}
          className="mt-4"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  // Check if election is currently active
  const now = new Date();
  const endDate = new Date(election.endDate);
  const startDate = new Date(election.startDate);
  const isElectionActive = election.status === "ACTIVE";

  if (!isElectionActive) {
    const isUpcoming = election.status === "UPCOMING" || now < startDate;
    const isCompleted = election.status === "COMPLETED";
    const hasEnded = now > endDate;

    return (
      <div className="container w-full space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          <span>Back to Elections</span>
        </Button>
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <div
            className={`mb-6 rounded-full p-4 ${
              isUpcoming
                ? "bg-yellow-100"
                : isCompleted || hasEnded
                  ? "bg-red-100"
                  : "bg-gray-100"
            }`}
          >
            <Vote
              className={`h-12 w-12 ${
                isUpcoming
                  ? "text-yellow-600"
                  : isCompleted || hasEnded
                    ? "text-red-600"
                    : "text-gray-600"
              }`}
            />
          </div>
          <h1 className="mb-4 text-3xl font-bold text-gray-900">
            {isUpcoming
              ? "Election Not Yet Started"
              : isCompleted
                ? "Election Completed"
                : hasEnded
                  ? "Election Has Ended"
                  : "Election Not Active"}
          </h1>
          <p className="mb-6 max-w-md text-lg text-gray-600">
            {isUpcoming
              ? "This election has not started yet. Please check back later."
              : isCompleted
                ? "This election has been completed and voting is no longer available."
                : hasEnded
                  ? "The voting period for this election has ended."
                  : "This election is not currently active."}
          </p>
          <div className="mb-6 rounded-lg border-2 border-blue-300 bg-blue-50 p-6">
            <h3 className="mb-4 text-lg font-bold text-blue-900 uppercase">
              Election Details
            </h3>
            <div className="space-y-2 text-left">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Election:</span>
                <span className="text-gray-900">{election.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Status:</span>
                <Badge
                  className={`${
                    isUpcoming
                      ? "bg-yellow-600"
                      : isCompleted || hasEnded
                        ? "bg-red-600"
                        : "bg-gray-600"
                  } text-white`}
                >
                  {election.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Start Date:</span>
                <span className="text-gray-900">
                  {format(new Date(election.startDate), "PPpp")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">End Date:</span>
                <span className="text-gray-900">
                  {format(new Date(election.endDate), "PPpp")}
                </span>
              </div>
            </div>
          </div>
          <Button
            onClick={() => router.push("/u/dashboard/elections")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            View All Elections
          </Button>
        </div>
      </div>
    );
  }

  if (hasVoted) {
    return (
      <div className="container w-full space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          <span>Back to Elections</span>
        </Button>
        <div className="flex flex-col items-center justify-center p-2 text-center">
          {/* <div className="mb-6 rounded-full bg-green-100 p-4">
            <Vote className="h-12 w-12 text-green-600" />
          </div> */}
          <h1 className="mb-4 text-3xl font-bold text-gray-900">
            Your Vote Has Been Submitted
          </h1>
          {/* <p className="mb-6 max-w-md text-lg text-gray-600">
            Thank you for participating in this election. Here are your selections:
          </p> */}
           <div className="mb-6 rounded-lg border-2 border-green-300 bg-green-50 p-6 w-full max-w-2xl">
            <h3 className="mb-4 text-lg font-bold text-green-900 uppercase">
              Election Details
            </h3>
            <div className="space-y-2 text-left">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Election:</span>
                <span className="text-gray-900">{election.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Status:</span>
                <Badge className="bg-green-600 text-white">ACTIVE</Badge>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Start Date:</span>
                <span className="text-gray-900">
                  {format(new Date(election.startDate), "PPpp")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">End Date:</span>
                <span className="text-gray-900">
                  {format(new Date(election.endDate), "PPpp")}
                </span>
              </div>
            </div>
          </div>
          <div className="mb-6 w-full max-w-2xl rounded-lg border-2 border-blue-300 bg-blue-50 p-6">
            <h3 className="mb-4 text-lg font-bold text-blue-900 uppercase">
              Your Votes
            </h3>
            <div className="space-y-3">
              {userVotes?.map((vote) => (
                <div
                  key={vote.id}
                  className="flex items-center justify-between border-b border-gray-200 pb-2 last:border-b-0"
                >
                  <span className="font-medium text-gray-700">
                    {vote.electionCandidate?.position?.name}:
                  </span>
                  <span className="font-semibold text-blue-600">
                    {vote.electionCandidate?.candidate.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
         
          <Button
            onClick={() => router.push("/u/dashboard/elections")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            View All Elections
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container w-full space-y-4">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft />
        <span>Back to Elections</span>
      </Button>
      <div>
        <h1 className="text-3xl font-bold">{election.title}</h1>
        <p className="text-muted-foreground mt-2">{election?.description}</p>
        <div className="mt-4 flex items-center space-x-4">
          <Badge className="bg-green-100 text-green-800">Active</Badge>
          <span className="text-sm text-gray-500">
            Ends: {format(election.endDate, "PPpp")}
          </span>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border-2 shadow-lg">
        <div className="text-primary-foreground bg-[color-mix(in_oklab,var(--primary)_70%,var(--foreground))] p-6">
          <div className="flex items-center space-x-3">
            <Vote className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">OFFICIAL BALLOT</h1>
              <p>University Student Elections</p>
            </div>
          </div>
        </div>
        <div className="border-b p-6">
          <h2 className="mb-2 text-xl font-bold">{election.title}</h2>
          <p className="text-muted-foreground mb-3">{election.description}</p>
          <div className="flex items-center space-x-4">
            <Badge className="bg-green-600 px-3 py-1 text-white">ACTIVE</Badge>
            <span className="text-sm font-medium text-gray-600">
              Voting ends: {format(election.endDate, "PPpp")}
            </span>
          </div>
        </div>
        <div className="border-b border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-start space-x-2">
            <AlertCircle className="mt-0.5 h-5 w-5 text-yellow-600" />
            <div>
              <h3 className="font-semibold text-yellow-800">
                VOTING INSTRUCTIONS
              </h3>
              <p className="text-sm text-yellow-700">
                Select ONE candidate for each position by clicking the circle
                next to their name. Review your selections before submitting
                your ballot.
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-8 p-6">
          {election?.positions.map((position) => (
            <div
              key={position.id}
              className="overflow-hidden rounded-lg border-2"
            >
              <div className="bg-accent border-b-2 p-4">
                <h3 className="text-lg font-bold tracking-wide uppercase">
                  {position.name}
                </h3>
                <p className="mt-1 text-sm">Vote for ONE (1) candidate</p>
              </div>
              <div className="p-4">
                <RadioGroup
                  value={selectedCandidates[position.id] || ""}
                  onValueChange={(value, eventDetails) => {
                    handleCandidateSelect(position.id, value as string);
                  }}
                >
                  {getCandidatesForPosition(position.id).map((candidate) => (
                    <CandidateCard
                      key={candidate.id}
                      candidate={candidate as any}
                      isSelected={
                        selectedCandidates[position.id] === candidate.id
                      }
                    />
                  ))}
                </RadioGroup>
              </div>
            </div>
          ))}
        </div>

        {/* Ballot Review and Submit */}
        <div className="border-t-2 border-gray-300 bg-gray-50 p-6">
          <div className="mb-6 rounded-lg border-2 border-blue-300 bg-white p-4">
            <h3 className="mb-4 text-lg font-bold tracking-wide text-blue-900 uppercase">
              BALLOT SUMMARY
            </h3>
            <div className="space-y-3">
              {election?.positions.map((position) => {
                const selectedCandidate = selectedCandidates[position.id]
                  ? getCandidatesForPosition(position.id).find(
                      (c) => c.id === selectedCandidates[position.id]
                    )
                  : null;

                return (
                  <div
                    key={position.id}
                    className="flex items-center justify-between border-b border-gray-200 py-2 last:border-b-0"
                  >
                    <span className="font-medium text-gray-900">
                      {position.name}:
                    </span>
                    <span
                      className={`font-medium ${selectedCandidate ? "text-blue-600" : "text-red-500"}`}
                    >
                      {selectedCandidate
                        ? selectedCandidate.name
                        : "NO SELECTION"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            {!canSubmitVote() && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  Please make a selection for all positions before submitting
                  your ballot.
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleSubmitVote}
              disabled={!canSubmitVote() || isSubmittingVote}
              className="w-full bg-green-700 py-4 text-lg font-bold tracking-wide text-white uppercase hover:bg-green-800"
              size="lg"
            >
              {isSubmittingVote
                ? "SUBMITTING BALLOT..."
                : "SUBMIT OFFICIAL BALLOT"}
            </Button>

            <p className="text-center text-xs text-gray-500">
              By submitting this ballot, you certify that you are eligible to
              vote in this election and that this ballot represents your true
              choices.
            </p>
          </div>
        </div>
      </div>

      <VoteConfirmationDialog
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        selectedCandidates={selectedCandidates}
        positions={election.positions}
        getCandidatesForPosition={getCandidatesForPosition}
        onConfirm={handleConfirmVote}
        isSubmitting={isSubmittingVote}
      />
    </div>
  );
}

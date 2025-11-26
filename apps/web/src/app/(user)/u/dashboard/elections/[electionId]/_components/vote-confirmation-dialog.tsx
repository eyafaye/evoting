"use client";

import React from "react";
import { CheckCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface VoteConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCandidates: Record<string, string>;
  positions: Array<{
    id: string;
    name: string;
  }>;
  getCandidatesForPosition: (positionId: string) => Array<{
    id: string;
    name: string;
  }>;
  onConfirm: () => void;
  isSubmitting: boolean;
}

export default function VoteConfirmationDialog({
  open,
  onOpenChange,
  selectedCandidates,
  positions,
  getCandidatesForPosition,
  onConfirm,
  isSubmitting,
}: VoteConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Confirm Your Vote
          </DialogTitle>
          <DialogDescription>
            Please review your selections below. Once submitted, your vote cannot be changed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-gray-50 p-4">
            <h3 className="mb-3 font-semibold text-gray-900">Your Selections:</h3>
            <div className="space-y-2">
              {positions.map((position) => {
                const selectedCandidate = selectedCandidates[position.id]
                  ? getCandidatesForPosition(position.id).find(
                      (c) => c.id === selectedCandidates[position.id]
                    )
                  : null;

                return (
                  <div
                    key={position.id}
                    className="flex items-center justify-between border-b border-gray-200 pb-2 last:border-b-0"
                  >
                    <span className="font-medium text-gray-700">
                      {position.name}:
                    </span>
                    <span className="font-semibold text-blue-600">
                      {selectedCandidate?.name || "No selection"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> By confirming, you certify that you are eligible to vote and that these selections represent your true choices.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Review Again
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Confirm & Submit Vote"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
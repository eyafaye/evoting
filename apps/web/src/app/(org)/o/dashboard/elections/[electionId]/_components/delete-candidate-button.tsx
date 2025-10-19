import React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

interface DeleteCandidateButton {
  id: string;
  electionId: string;
  positionId: string;
  orgId: string;
}

export default function DeleteCandidateButton({
  id,
  electionId,
  positionId,
  orgId,
}: DeleteCandidateButton) {
  const qc = useQueryClient();

  const { mutateAsync, isPending } = useMutation(
    trpc.candidate.delete.removeCandidate.mutationOptions()
  );

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={async () => {
        mutateAsync(
          {
            electionId: electionId,
            candidateId: id,
            positionId: positionId,
          },
          {
            onSuccess: () => {
              qc.invalidateQueries({
                queryKey: trpc.election.get.id.queryKey({ id: electionId }),
              });
              qc.invalidateQueries({
                queryKey: trpc.election.get.byOrganization.queryKey({
                  organizationId: orgId,
                }),
              });
              toast.success("Candidate removed successfully");
            },
            onError: (error) => {
              console.error(error);
              toast.error(error.message);
            },
          }
        );
      }}
    >
      {isPending ? <Loader2 className="animate-spin" /> : <Trash2 />}
    </Button>
  );
}

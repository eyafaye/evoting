import React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

interface DeleteCandidateButton {
  id: string;
}

export default function DeleteCandidateButton({ id }: DeleteCandidateButton) {
  const qc = useQueryClient();

  const { mutateAsync, isPending } = useMutation(
    trpc.candidate.delete.mutationOptions()
  );
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={async () => {
        mutateAsync(
          {
            id,
          },
          {
            onSuccess: () => {
              qc.invalidateQueries({
                queryKey: trpc.election.get.id.queryKey(),
              });
              toast.success("Candidate deleted successfully");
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

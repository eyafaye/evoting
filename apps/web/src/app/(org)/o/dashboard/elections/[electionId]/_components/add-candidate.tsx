"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, XIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxIcon,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type {
  Candidate,
  ElectionCandidate,
  Position,
} from "../../../../../../../../../server/prisma/generated/client";

interface AddCandidateProps {
  electionId: string;
  position: Position;
  orgId: string;
  electionCandidates: Array<ElectionCandidate>;
}

export default function AddCandidate({
  electionId,
  position,
  orgId,
  electionCandidates,
}: AddCandidateProps) {
  const qc = useQueryClient();
  const [value, setValue] = React.useState<Candidate | null>(null);
  const [open, setOpen] = React.useState(false);

  const { data, isLoading, isRefetching, isError } = useQuery(
    trpc.candidate.get.byOrganization.queryOptions(
      { organizationId: orgId },
      {
        enabled: !!orgId,
      }
    )
  );

  const { mutateAsync, isPending } = useMutation(
    trpc.election.position.addCandidate.mutationOptions()
  );

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={() => {
        setValue(null);
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <Plus />
            Add Candidate
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Add New Candidate for{" "}
            <span className="capitalize">{position.name}</span>
          </DialogTitle>
          <DialogDescription>
            Add a candidate to this position
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {isLoading || isRefetching ? (
            <div className="mx-auto grid h-80 w-full place-items-center">
              <Loader2 className="text-primary animate-spin" />
            </div>
          ) : isError || !data || !orgId ? (
            <div className="mx-auto grid h-80 w-full place-items-center">
              <p className="text-destructive">Failed to load data</p>
            </div>
          ) : data.length === 0 ? (
            <div className="mx-auto flex h-80 w-full flex-col items-center justify-center gap-2">
              <p className="text-muted-foreground">No candidates found</p>
            </div>
          ) : (
            <React.Fragment>
              <Combobox
                items={data}
                value={value}
                onValueChange={setValue}
                itemToStringValue={(item) => item.id}
                itemToStringLabel={(item) => item.name}
                disabled={isPending}
              >
                <ComboboxInput
                  render={(props) => (
                    <Label className="flex w-full flex-col items-start gap-2">
                      Search candidate
                      <div className="relative w-full">
                        <Input placeholder="Search" {...props} />
                        <div className="absolute top-0 right-2 flex h-full items-center gap-1">
                          <ComboboxClear
                            render={
                              <Button
                                size="icon"
                                variant="ghost"
                                className="[&]:size-5"
                              >
                                <XIcon className="size-3.5" />
                              </Button>
                            }
                          />
                          <ComboboxTrigger>
                            <ComboboxIcon />
                          </ComboboxTrigger>
                        </div>
                      </div>
                    </Label>
                  )}
                />
                <ComboboxContent sideOffset={6}>
                  <ComboboxEmpty>No candidates found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item: Candidate) => {
                      const isAlreadyInElection = electionCandidates.some(
                        (ec) => ec.candidateId === item.id
                      );

                      return (
                        <ComboboxItem
                          key={item.id}
                          value={item}
                          disabled={isAlreadyInElection}
                          className={
                            isAlreadyInElection
                              ? "cursor-not-allowed opacity-50"
                              : ""
                          }
                        >
                          <div className="flex w-full justify-between">
                            <span>{item.name}</span>
                            {isAlreadyInElection && (
                              <span className="text-muted-foreground text-xs">
                                Already added
                              </span>
                            )}
                          </div>
                        </ComboboxItem>
                      );
                    }}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </React.Fragment>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={isPending || !value}
            onClick={async () => {
                await mutateAsync(
                {
                  candidateId: (value as any)?.id,
                  electionId: electionId,
                  positionId: position.id,
                },
                {
                  onSuccess: () => {
                    qc.invalidateQueries({
                      queryKey: trpc.election.get.id.queryKey({
                        id: electionId,
                      }),
                    });
                    qc.invalidateQueries({
                      queryKey: trpc.election.get.byOrganization.queryKey({
                        organizationId: orgId,
                      }),
                    });
                    setOpen(false);
                    toast.success("Candidate added succcesfully");
                  },
                  onError: (error) => {
                    console.error(error);
                    toast.error(error.message);
                  },
                }
              );
            }}
          >
            {isPending && <Loader2 className="animate-spin" />}
            Confirm
          </Button>
          <DialogClose render={<Button variant="outline">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

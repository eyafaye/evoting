"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDownIcon, Edit, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { ElectionStatus } from "@/lib/enums";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

import { ElectionSchema, formatDateLocal, positions } from "../_lib";
import type {
  Candidate,
  Election,
  ElectionCandidate,
  Position,
  Vote,
} from "../../../../../../../../server/prisma/generated/client";

interface UpdateElectionDialogProps {
  election: Omit<
    Election,
    "createdAt" | "updatedAt" | "startDate" | "endDate"
  > & {
    electionCandidate: Array<
      ElectionCandidate & {
        position: Position;
        candidate: Candidate;
        votes: Array<Vote>;
      }
    >;
    positions: Array<Position>;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
  };
  disabled?: boolean;
  orgId: string;
}

export function UpdateElectionDialog({
  election,
  disabled,
  orgId,
}: UpdateElectionDialogProps) {
  const qc = useQueryClient();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const { mutateAsync } = useMutation(trpc.election.update.mutationOptions());

  const positionsMap = election.electionCandidate.reduce(
    (acc, ec) => {
      if (!ec.position) return acc;
      if (!acc[ec.position.id]) {
        acc[ec.position.id] = {
          id: ec.position.id,
          name: ec.position.name,
          candidates: [],
        };
      }
      if (ec.candidate) {
        acc[ec.position.id].candidates.push(ec.candidate);
      }
      return acc;
    },
    {} as Record<string, { id: string; name: string; candidates: any[] }>
  );

  const propPositions = Object.values(positionsMap);
  const hasCandidates = propPositions.some((p) => p.candidates.length > 0);

  const form = useForm({
    defaultValues: {
      title: election.title,
      description: election.description,
      startDate: election.startDate,
      endDate: election.endDate,
      positions: election.positions.map((p) => p.name),
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        { id: election.id, organizationId: orgId, ...value },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.election.get.byOrganization.queryKey({
                organizationId: orgId,
              }),
            });
            qc.invalidateQueries({
              queryKey: trpc.election.get.id.queryKey({
                id: election.id,
              }),
            });
            setIsOpen(false);
            toast.success("Election updated successfully");
          },
          onError: (error) => {
            console.error(error);
            toast.error(error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: ElectionSchema,
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline">
            <Edit />
            Edit
          </Button>
        }
      />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Election</DialogTitle>
          <DialogDescription>
            Update details for{" "}
            <span className="font-semibold">{election.title}</span>
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <form.Field name="title">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Election Title</Label>
                    <Input
                      id={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Field name="description">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description</Label>
                    <Textarea
                      id={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-4">
            <form.Field name="startDate">
              {(field) => {
                const selectedDate = field.state.value
                  ? new Date(field.state.value)
                  : undefined;

                return (
                  <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <div className="space-y-2">
                        <Label htmlFor={field.name}>Start Date</Label>

                        <Popover>
                          <PopoverTrigger
                            render={
                              <Button
                                variant="outline"
                                id="date"
                                className="w-full justify-between font-normal"
                                disabled={isSubmitting || disabled}
                              >
                                {selectedDate
                                  ? selectedDate.toLocaleDateString()
                                  : "Select date"}
                                <ChevronDownIcon />
                              </Button>
                            }
                          />
                          <PopoverContent
                            className="w-auto overflow-hidden p-0"
                            align="start"
                          >
                            <Calendar
                              mode="single"
                              selected={selectedDate}
                              captionLayout="dropdown"
                              onSelect={(date) => {
                                if (date) {
                                  field.handleChange(formatDateLocal(date));
                                }
                              }}
                            />
                          </PopoverContent>
                        </Popover>

                        {/* hidden input keeps form + validation happy */}
                        <input
                          type="hidden"
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                        />

                        {field.state.meta.errors.map((error, index) => (
                          <p
                            key={index}
                            className="text-destructive -mt-2 text-xs"
                          >
                            {typeof error === "object" && error !== null
                              ? error.message
                              : String(error)}
                          </p>
                        ))}
                      </div>
                    )}
                  </form.Subscribe>
                );
              }}
            </form.Field>

            <form.Field name="endDate">
              {(field) => {
                const selectedDate = field.state.value
                  ? new Date(field.state.value)
                  : undefined;

                return (
                  <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <div className="space-y-2">
                        <Label htmlFor={field.name}>End Date</Label>

                        <Popover>
                          <PopoverTrigger
                            render={
                              <Button
                                variant="outline"
                                id="date"
                                className="w-full justify-between font-normal"
                                disabled={isSubmitting || disabled}
                              >
                                {selectedDate
                                  ? selectedDate.toLocaleDateString()
                                  : "Select date"}
                                <ChevronDownIcon />
                              </Button>
                            }
                          />
                          <PopoverContent
                            className="w-auto overflow-hidden p-0"
                            align="start"
                          >
                            <Calendar
                              mode="single"
                              selected={selectedDate}
                              captionLayout="dropdown"
                              onSelect={(date) => {
                                if (date) {
                                  field.handleChange(formatDateLocal(date));
                                }
                              }}
                            />
                          </PopoverContent>
                        </Popover>

                        {/* hidden input keeps form + validation happy */}
                        <input
                          type="hidden"
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                        />

                        {field.state.meta.errors.map((error, index) => (
                          <p
                            key={index}
                            className="text-destructive -mt-2 text-xs"
                          >
                            {typeof error === "object" && error !== null
                              ? error.message
                              : String(error)}
                          </p>
                        ))}
                      </div>
                    )}
                  </form.Subscribe>
                );
              }}
            </form.Field>
          </div>
          {hasCandidates && (
            <p className="text-muted-foreground text-sm">
              You cannot modify positions because candidates are already
              assigned.
            </p>
          )}
          <form.Field name="positions">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label>Positions</Label>
                    <Combobox
                      items={positions}
                      multiple
                      value={positions.filter((p) =>
                        field.state.value.includes(p.value)
                      )}
                      onValueChange={(
                        val: { value: string; label: string }[]
                      ) => field.handleChange(val.map((v) => v.value))}
                      disabled={isSubmitting || disabled || hasCandidates}
                    >
                      <ComboboxChips ref={containerRef}>
                        <ComboboxValue>
                          {(value: { value: string; label: string }[]) => (
                            <>
                              {value.map((item) => (
                                <ComboboxChip key={item.value}>
                                  {item.label}
                                </ComboboxChip>
                              ))}
                              <ComboboxInput
                                placeholder={
                                  value.length > 0 ? "" : "e.g. President"
                                }
                              />
                            </>
                          )}
                        </ComboboxValue>
                      </ComboboxChips>
                      <ComboboxContent anchor={containerRef} sideOffset={6}>
                        <ComboboxEmpty>No position found.</ComboboxEmpty>
                        <ComboboxList>
                          {(item: { value: string; label: string }) => (
                            <ComboboxItem key={item.value} value={item}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <div className="flex justify-end">
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  disabled={state.isSubmitting || form.state.isPristine}
                >
                  Update Election
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

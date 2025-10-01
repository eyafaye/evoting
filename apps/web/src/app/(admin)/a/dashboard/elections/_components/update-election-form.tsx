"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDownIcon, Edit, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { ElectionSchema, formatDateLocal, positions } from "../_lib";
import type {
  Election,
  Position,
} from "../../../../../../../../server/prisma/generated/client";
import { ElectionStatus } from "../../../../../../../../server/prisma/generated/enums";

interface UpdateElectionDialogProps {
  election: Omit<
    Election,
    "createdAt" | "updatedAt" | "startDate" | "endDate"
  > & {
    positions: Position[];
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
  };
  disabled?: boolean;
}

export function UpdateElectionDialog({
  election,
  disabled,
}: UpdateElectionDialogProps) {
  const qc = useQueryClient();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const {
    data: organizations,
    isLoading,
    isError,
  } = useQuery(
    trpc.organization.get.all.queryOptions(undefined, {
      enabled: isOpen,
    })
  );

  const { mutateAsync } = useMutation(trpc.election.update.mutationOptions());

  const form = useForm({
    defaultValues: {
      title: election.title,
      description: election.description,
      startDate: election.startDate,
      endDate: election.endDate,
      status: election.status,
      positions: election.positions.map((p) => p.name),
      organizationId: election.organizationId,
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        { id: election.id, ...value },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.election.get.all.queryKey(),
            });
            qc.invalidateQueries({
              queryKey: trpc.election.get.id.queryKey({ id: election.id }),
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
              <div className="space-y-2">
                <Label htmlFor={field.name}>Election Title</Label>
                <Input
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  disabled={form.state.isSubmitting}
                />
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-destructive">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
          <form.Field name="description">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Description</Label>
                <Textarea
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  disabled={form.state.isSubmitting}
                />
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-destructive text-sm">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
          <form.Field name="organizationId">
            {(field) => {
              return (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>
                    Organization
                    {isLoading && <Loader2 className="size-3 animate-spin" />}
                  </Label>
                  <Select
                    value={field.state.value}
                    onValueChange={(value) => {
                      field.handleChange(value);
                    }}
                    disabled={form.state.isSubmitting || isLoading}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select organization..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Organizations</SelectLabel>
                        {organizations?.map((org) => (
                          <SelectItem key={org.id} value={org.id}>
                            <div className="flex flex-col items-start">
                              <span className="font-medium">
                                {org.name} ({org.shortName})
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  {field.state.meta.errors.map((error) => (
                    <p
                      key={error?.message}
                      className="text-destructive text-sm"
                    >
                      {error?.message}
                    </p>
                  ))}
                </div>
              );
            }}
          </form.Field>
          <div className="grid grid-cols-2 gap-4">
            <form.Field name="startDate">
              {(field) => {
                const selectedDate = field.state.value
                  ? new Date(field.state.value)
                  : undefined;

                return (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Start Date</Label>

                    <Popover>
                      <PopoverTrigger
                        render={
                          <Button
                            variant="outline"
                            id="date"
                            className="w-full justify-between font-normal"
                            disabled={form.state.isSubmitting || disabled}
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

                    {field.state.meta.errors.map((error) => (
                      <p
                        key={error?.message}
                        className="text-destructive text-sm"
                      >
                        {error?.message}
                      </p>
                    ))}
                  </div>
                );
              }}
            </form.Field>

            <form.Field name="endDate">
              {(field) => {
                const selectedDate = field.state.value
                  ? new Date(field.state.value)
                  : undefined;

                return (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Start Date</Label>

                    <Popover>
                      <PopoverTrigger
                        render={
                          <Button
                            variant="outline"
                            id="date"
                            className="w-full justify-between font-normal"
                            disabled={form.state.isSubmitting || disabled}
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

                    {field.state.meta.errors.map((error) => (
                      <p
                        key={error?.message}
                        className="text-destructive text-sm"
                      >
                        {error?.message}
                      </p>
                    ))}
                  </div>
                );
              }}
            </form.Field>
          </div>
          {/* Status */}
          <form.Field name="status">
            {(field) => (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(val) =>
                    field.handleChange(val as ElectionStatus)
                  }
                  disabled={form.state.isSubmitting || disabled}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Status</SelectLabel>
                      <SelectItem value={ElectionStatus.UPCOMING}>
                        Upcoming
                      </SelectItem>
                      <SelectItem value={ElectionStatus.ACTIVE}>
                        Active
                      </SelectItem>
                      <SelectItem value={ElectionStatus.COMPLETED}>
                        Completed
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-destructive text-sm">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
          {/* Positions */}
          <form.Field name="positions">
            {(field) => (
              <div className="space-y-2">
                <Label>Positions</Label>
                <Combobox
                  items={positions}
                  multiple
                  value={positions.filter((p) =>
                    field.state.value.includes(p.value)
                  )}
                  onValueChange={(val: { value: string; label: string }[]) =>
                    field.handleChange(val.map((v) => v.value))
                  }
                  disabled={form.state.isSubmitting || disabled}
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
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-destructive text-sm">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>

          <div className="flex justify-end">
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  disabled={!state.canSubmit || state.isSubmitting}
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

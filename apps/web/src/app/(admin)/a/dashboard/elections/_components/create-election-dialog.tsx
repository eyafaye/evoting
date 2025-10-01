"use client";

import React from "react";
import { convertSegmentPathToStaticExportFilename } from "next/dist/shared/lib/segment-cache/segment-value-encoding";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronDownIcon, Loader2, Plus } from "lucide-react";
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
import type { Organization } from "../../../../../../../../server/prisma/generated/client";
import { ElectionStatus } from "../../../../../../../../server/prisma/generated/enums";

export function CreateElectionDialog() {
  const qc = useQueryClient();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const {
    data: organizations,
    isLoading,
    isError,
  } = useQuery(
    trpc.organization.get.all.queryOptions(undefined, {
      enabled: isCreateDialogOpen,
    })
  );

  const { mutateAsync } = useMutation(trpc.election.create.mutationOptions());

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      status: ElectionStatus.UPCOMING as ElectionStatus,
      positions: [] as string[],
      organizationId: "",
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(value, {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: trpc.election.get.all.queryKey() });
          form.reset();
          setIsCreateDialogOpen(false);
          toast.success("Election created successfully");
        },
        onError: (error) => {
          console.error(error);
          toast.error(error.message);
        },
      });
    },
    validators: {
      onSubmit: ElectionSchema,
    },
  });

  return (
    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus />
            Create Election
          </Button>
        }
      />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Election</DialogTitle>
          <DialogDescription>
            Set up a new election for students to participate in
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
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  placeholder="e.g., Student Government Elections 2024"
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
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  placeholder="Brief description of the election"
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
                    Organization{" "}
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

                const today = new Date();
                today.setHours(0, 0, 0, 0);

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
                            disabled={form.state.isSubmitting}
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
                          // Disable all dates before or equal to today
                          disabled={(date) => {
                            // Set the time to midnight for comparison
                            const d = new Date(date);
                            d.setHours(0, 0, 0, 0);
                            return d <= today;
                          }}
                          onSelect={(date) => {
                            if (date) {
                              field.handleChange(formatDateLocal(date));
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>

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

                const today = new Date();
                today.setHours(0, 0, 0, 0);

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
                            disabled={form.state.isSubmitting}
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
                          // Disable all dates before or equal to today
                          disabled={(date) => {
                            // Set the time to midnight for comparison
                            const d = new Date(date);
                            d.setHours(0, 0, 0, 0);
                            return d <= today;
                          }}
                          onSelect={(date) => {
                            if (date) {
                              field.handleChange(formatDateLocal(date));
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>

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
          <form.Field name="status">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Status</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(val) =>
                    field.handleChange(val as ElectionStatus)
                  }
                  disabled={form.state.isSubmitting}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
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

          <form.Field name="positions">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Positions</Label>
                <Combobox
                  items={positions}
                  multiple
                  value={positions.filter((p) =>
                    field.state.value.includes(p.value)
                  )}
                  onValueChange={(val: { value: string; label: string }[]) =>
                    field.handleChange(val.map((v) => v.value))
                  }
                  disabled={form.state.isSubmitting}
                >
                  <ComboboxChips ref={containerRef}>
                    <ComboboxValue>
                      {(value: { value: string; label: string }[]) => (
                        <>
                          {value.map((item) => (
                            <ComboboxChip
                              key={item.value}
                              aria-label={item.label}
                            >
                              {item.label}
                            </ComboboxChip>
                          ))}
                          <ComboboxInput
                            id={field.name}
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

          <div className="flex justify-end space-x-2">
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  variant="outline"
                  disabled={!state.canSubmit || state.isSubmitting}
                >
                  Create Election
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

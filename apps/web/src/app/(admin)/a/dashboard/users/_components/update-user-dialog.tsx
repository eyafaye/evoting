"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

import { UserRole } from "@/lib/enums";
import { Button } from "@/components/ui/button";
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
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputField,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "@/components/ui/number-input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { User } from "../../../../../../../../server/prisma/generated/client";

interface UpdateUserDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (state: boolean) => void;
  menuTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function UpdateUserDialog({
  user,
  open,
  onOpenChange,
  menuTriggerRef,
}: UpdateUserDialogProps) {
  const qc = useQueryClient();
  const { mutateAsync } = useMutation(trpc.user.update.mutationOptions({}));

  const form = useForm({
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role as UserRole,
      schoolId: user.schoolId ?? "",
      section: user.section ?? "",
      year: user.year ?? 1,
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        {
          id: user.id,
          ...value,
        },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.user.get.all.queryKey(),
            });
            qc.invalidateQueries({
              queryKey: trpc.organization.get.all.queryKey(),
            });
            qc.invalidateQueries({
              queryKey: trpc.organization.get.byUser.queryKey({
                userId: user.id,
              }),
            });
            onOpenChange(false);
            form.reset();
            toast.success("User updated successfully");
          },
          onError: (error) => {
            toast.error(error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(1, "Name is required"),
        role: z.enum(["admin", "org", "user"]),
        email: z.email("Please enter a valid email address"),
        schoolId: z.string().min(1, "School ID is required"),
        section: z.string().min(1, "Section is required"),
        year: z
          .number({ error: "Year must be a number" })
          .int("Year must be an integer")
          .min(1, "Year is required"),
      }),
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[420px]" finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
          <DialogDescription>
            Modify the fields to update the user
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          className="flex flex-col space-y-4"
        >
          <form.Field name="name">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Full Name</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter full name"
                      disabled={isSubmitting}
                      autoComplete="name"
                      aria-invalid={field.state.meta.errors.length > 0}
                      onChange={(e) => field.handleChange(e.target.value)}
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

          <form.Field name="email">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Email</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      value={field.state.value}
                      placeholder="Enter email address"
                      disabled={isSubmitting}
                      autoComplete="email"
                      aria-invalid={field.state.meta.errors.length > 0}
                      onChange={(e) => field.handleChange(e.target.value)}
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
          <div className="flex w-full items-center gap-3">
            <form.Field name="role">
              {(field) => (
                <div className="w-full space-y-2">
                  <Label htmlFor={field.name}>Role</Label>
                  <Select
                    value={field.state.value}
                    onValueChange={(val) => {
                      field.handleChange(val as UserRole);
                    }}
                    disabled={form.state.isSubmitting}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Role</SelectLabel>
                        <SelectItem value={UserRole.USER}>User</SelectItem>
                        <SelectItem value={UserRole.ORG}>
                          Organization Officer
                        </SelectItem>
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
              )}
            </form.Field>
            <form.Field name="year">
              {(field) => (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <div className="flex w-full flex-col gap-4">
                      <NumberInput
                        min={1}
                        max={4}
                        value={field.state.value}
                        onValueChange={(value) =>
                          field.handleChange(value ?? 1)
                        }
                        disabled={isSubmitting}
                      >
                        <NumberInputScrubArea className="mb-1">
                          <Label htmlFor={field.name}>Year Level</Label>
                        </NumberInputScrubArea>
                        <NumberInputGroup>
                          <NumberInputDecrement />
                          <NumberInputField
                            id={field.name}
                            name={field.name}
                            aria-invalid={field.state.meta.errors.length > 0}
                          />
                          <NumberInputIncrement />
                        </NumberInputGroup>
                      </NumberInput>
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
              )}
            </form.Field>
          </div>
          <div className="flex w-full items-center gap-3">
            <form.Field name="schoolId">
              {(field) => (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={field.name}>School ID</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        value={field.state.value}
                        placeholder="Enter id"
                        disabled={isSubmitting}
                        aria-invalid={field.state.meta.errors.length > 0}
                        onChange={(e) => field.handleChange(e.target.value)}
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
              )}
            </form.Field>
            <form.Field name="section">
              {(field) => (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={field.name}>Section</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        value={field.state.value}
                        placeholder="Enter section"
                        disabled={isSubmitting}
                        aria-invalid={field.state.meta.errors.length > 0}
                        onChange={(e) => field.handleChange(e.target.value)}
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
              )}
            </form.Field>
          </div>
          <DialogFooter>
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  variant="outline"
                  disabled={form.state.isSubmitting || form.state.isPristine}
                >
                  {state.isSubmitting && <Loader2 className="animate-spin" />}
                  Update User
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

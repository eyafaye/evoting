"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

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
        email: z.email("Please enter a valid email address"),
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
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Full Name</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  placeholder="Enter full name"
                  disabled={form.state.isSubmitting}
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
          </form.Field>

          <form.Field name="email">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Email</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  value={field.state.value}
                  placeholder="Enter email address"
                  disabled={form.state.isSubmitting}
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
          </form.Field>
          <DialogFooter>
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  variant="outline"
                  disabled={!state.canSubmit || state.isSubmitting}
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

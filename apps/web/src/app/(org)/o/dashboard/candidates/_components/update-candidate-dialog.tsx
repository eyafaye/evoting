import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";

import type { Candidate } from "../../../../../../../../server/prisma/generated/client";

interface UpdateCandidateDialogProps {
  data: Candidate;
  open: boolean;
  onOpenChange: (state: boolean) => void;
  menuTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

export default function UpdateCandidateDialog({
  data,
  open,
  onOpenChange,
  menuTriggerRef,
}: UpdateCandidateDialogProps) {
  const qc = useQueryClient();
  const { mutateAsync } = useMutation(trpc.candidate.update.mutationOptions());

  const form = useForm({
    defaultValues: {
      name: data.name,
      bio: data.bio,
      yearAndCourse: data.yearAndCourse,
      studentId: data.studentId,
      contact: data.contact,
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        {
          id: data.id,
          bio: value.bio,
          name: value.name,
          yearAndCourse: value.yearAndCourse,
          studentId: value.studentId,
          contact: value.contact,
        },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.candidate.get.byOrganization.queryKey(),
            });
            onOpenChange(false);
            form.reset();
            toast.success("Candidate updated successfully");
          },
          onError: (error) => {
            console.error(error);
            toast.error(error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(1, "Name is required"),
        bio: z
          .string()
          .min(1, "Bio is required")
          .max(250, "Cannot exceed 250 characters"),
        yearAndCourse: z.string().min(1, "Year and course is required"),
        studentId: z.string().min(1, "Student ID is required"),
        contact: z.string().min(1, "Contact is required"),
      }),
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>Add New Candidate</DialogTitle>
          <DialogDescription>Add a candidate</DialogDescription>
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
          <form.Field name="studentId">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Student ID</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter student ID"
                      disabled={isSubmitting}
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
          <form.Field name="yearAndCourse">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Year and Course</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="e.g. 3rd Year BSIT"
                      disabled={isSubmitting}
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
          <form.Field name="contact">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Contact</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="e.g. Jasaan, No."
                      disabled={isSubmitting}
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
          <form.Field name="bio">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Bio</Label>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter bio"
                      disabled={isSubmitting}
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
          <form.Subscribe>
            {(state) => (
              <Button
                variant="outline"
                className="mt-2 ml-auto"
                disabled={form.state.isSubmitting || form.state.isPristine}
              >
                {state.isSubmitting && <Loader2 className="animate-spin" />}
                Update Candidate
              </Button>
            )}
          </form.Subscribe>
        </form>
      </DialogContent>
    </Dialog>
  );
}

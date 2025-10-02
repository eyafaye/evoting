"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Loader2, Plus } from "lucide-react";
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

interface EditCandidateDialogProps {
  data: {
    id: string;
    name: string;
    bio: string;
  };
}

export default function EditCandidateDialog({
  data,
}: EditCandidateDialogProps) {
  const { id, name, bio } = data;
  const [open, setOpen] = React.useState(false);
  const qc = useQueryClient();
  const { mutateAsync } = useMutation(trpc.candidate.update.mutationOptions());
  const form = useForm({
    defaultValues: {
      name: name,
      bio: bio,
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        {
          bio: value.bio,
          name: value.name,
          id,
        },
        {
          onSuccess: () => {
            qc.invalidateQueries({ queryKey: trpc.election.get.id.queryKey() });
            form.reset();
            setOpen(false);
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
      }),
    },
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <Edit />
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update New Candidate</DialogTitle>
          <DialogDescription>
            Update a candidate for the selected position in this election.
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
          <form.Field name="bio">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Bio</Label>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  placeholder="Enter bio"
                  disabled={form.state.isSubmitting}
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
          <form.Subscribe>
            {(state) => (
              <Button
                variant="outline"
                className="mt-2 ml-auto"
                disabled={!state.isDirty || state.isSubmitting}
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

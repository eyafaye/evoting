"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pen, Plus } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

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
import type { Rule } from "../../../../../../../../../server/prisma/generated/client";


interface EditRuleDialogProps {
  rule: Omit<Rule, "createdAt" | "updatedAt"> & {
    createdAt: string;
    updatedAt: string;
  };
}

export default function EditRuleDialog({ rule }: EditRuleDialogProps) {
  const qc = useQueryClient();
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = React.useState(false);

  const { mutateAsync } = useMutation(trpc.rule.update.mutationOptions());

  const form = useForm({
    defaultValues: {
      description: rule.description ?? "",
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        { id: rule.id, ...value },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.rule.get.queryKey(),
            });
            form.reset();
            setIsUpdateDialogOpen(false);
            toast.success("Rule updated successfully");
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
        description: z.string().min(1, "Rule is required"),
      }),
    },
  });
  return (
    <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
      <DialogTrigger
        render={
          <Button>
            Edit <Pen className="size-3" />
          </Button>
        }
      />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Update Rules and Regulations</DialogTitle>
          <DialogDescription>
            Update election rules and regulations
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
          <form.Field name="description">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description</Label>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      placeholder="Brief description of the rules and regulations"
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
                      className="h-80 break-all"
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
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <div className="flex justify-end space-x-2">
            <form.Subscribe>
              {(state) => (
                <Button
                  type="submit"
                  variant="outline"
                  disabled={state.isSubmitting || state.isPristine}
                >
                  Update Rules and Regulations
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";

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

import { OrganizationSchema } from "../_lib";
import type { Organization } from "../../../../../../../../server/prisma/generated/client";

interface UpdateOrganizationDialogProps {
  organization: Omit<Organization, "createdAt" | "updatedAt"> & {
    createdAt: string;
    updatedAt: string;
  };
}

export default function UpdateOrgDialog({
  organization,
}: UpdateOrganizationDialogProps) {
  const qc = useQueryClient();
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = React.useState(false);

  const { mutateAsync } = useMutation(
    trpc.organization.update.mutationOptions()
  );

  const form = useForm({
    defaultValues: {
      name: organization.name,
      description: organization.description ?? "",
      shortName: organization.shortName,
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        { id: organization.id, ...value },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.organization.get.all.queryKey(),
            });
            qc.invalidateQueries({
              queryKey: trpc.organization.get.id.queryKey({
                id: organization.id,
              }),
            });
            form.reset();
            setIsUpdateDialogOpen(false);
            toast.success("Organization updated successfully");
          },
          onError: (error) => {
            console.error(error);
            toast.error(error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: OrganizationSchema,
    },
  });
  return (
    <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
      <DialogTrigger render={<Button variant="outline">Edit</Button>} />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Update New Organization</DialogTitle>
          <DialogDescription>
            Set up a new organization for students to participate in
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
          <form.Field name="name">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Organization name</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      placeholder="e.g., Student Government Organization 2024"
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
                    />
                    {field.state.meta.errors.map((error) => (
                      <p key={error?.message} className="text-destructive">
                        {error?.message}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Field name="shortName">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Organization short name</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      placeholder="e.g., SG"
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
                    />
                    {field.state.meta.errors.map((error) => (
                      <p key={error?.message} className="text-destructive">
                        {error?.message}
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
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      placeholder="Brief description of the organization"
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={isSubmitting}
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
                  Update Organization
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

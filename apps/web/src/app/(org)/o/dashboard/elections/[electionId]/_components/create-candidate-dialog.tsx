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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface CreateCandidateDialogProps {
  positionId: string;
}

export default function CreateCandidateDialog({
  positionId,
}: CreateCandidateDialogProps) {
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = React.useState(false);
  const qc = useQueryClient();
  const { mutateAsync } = useMutation(trpc.candidate.create.mutationOptions());

  const { data: availableUsers, isLoading: isLoadingUsers } = useQuery(
    trpc.candidate.get.availableUsers.queryOptions(
      { positionId },
      {
        enabled: open,
      }
    )
  );

  const form = useForm({
    defaultValues: {
      name: "",
      bio: "",
      userId: "",
    },
    onSubmit: async ({ value }) => {
      await mutateAsync(
        {
          bio: value.bio,
          name: value.name,
          positionId: positionId,
          userId: value.userId,
        },
        {
          onSuccess: () => {
            qc.invalidateQueries({ queryKey: trpc.election.get.id.queryKey() });
            form.reset();
            setOpen(false);
            toast.success("Candidate created successfully");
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
        userId: z.string().min(1, "Please select a user"),
      }),
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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
          <DialogTitle>Add New Candidate</DialogTitle>
          <DialogDescription>
            Add a candidate for the selected position in this election.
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
          <form.Field name="userId">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Select User</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(value) => field.handleChange(value)}
                  disabled={
                    form.state.isSubmitting || isPending || isLoadingUsers
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers?.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{user.name}</span>
                          <span className="text-muted-foreground text-sm">
                            {user.email} • {user.schoolId} • Year {user.year} •{" "}
                            {user.section}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

          <form.Field name="name">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Full Name</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  placeholder="Enter full name"
                  disabled={form.state.isSubmitting || isPending}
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
                  disabled={form.state.isSubmitting || isPending}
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
                Add Candidate
              </Button>
            )}
          </form.Subscribe>
        </form>
      </DialogContent>
    </Dialog>
  );
}

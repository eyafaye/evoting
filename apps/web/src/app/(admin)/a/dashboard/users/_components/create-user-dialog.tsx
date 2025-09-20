"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Roles } from "../_lib";

export default function CreateUserDialog() {
  const router = useRouter();
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [partyDialogOpen, setPartyDialogOpen] = React.useState(false);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      role: "user" as Roles,
      partyName: "",
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.admin.createUser(
        {
          email: value.email,
          password: value.password,
          name: value.name,
          role: value.role,
          data: {
            party: value.partyName,
          },
        },
        {
          onSuccess: (data) => {
            qc.invalidateQueries({
              queryKey: trpc.user.get.all.queryKey(),
            });
            form.reset();
            setOpen(false);
            toast.success("User created successfully");
          },
          onError: (error) => {
            router.refresh();
            toast.error(error.error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: z
        .object({
          name: z.string().min(1, "Name is required"),
          email: z.email("Please enter a valid email address"),
          role: z.enum(["admin", "org", "user"]),
          partyName: z.string(),
          password: z
            .string({ error: "Password is required" })
            .min(8, "Password must be at least 8 characters"),
          confirmPassword: z.string({
            error: "Please confirm your password",
          }),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: "Passwords don't match",
          path: ["confirmPassword"],
        }),
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          form.reset();
        }
      }}
    >
      <DialogTrigger
        render={
          <Button size="sm">
            <Plus />
            Add User
          </Button>
        }
      />
      <DialogContent className="w-[420px]">
        <DialogHeader>
          <DialogTitle>Add new user</DialogTitle>
          <DialogDescription>
            Fill in the fields to create a new user account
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
          <div>
            <form.Field name="role">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>Role</Label>
                  <Select
                    value={field.state.value}
                    onValueChange={(val) => {
                      field.handleChange(val as Roles);
                      if (val === "org") {
                        setPartyDialogOpen(true);
                      } else {
                        form.setFieldValue("partyName", "");
                      }
                    }}
                    disabled={
                      form.state.isSubmitting ||
                      form.state.values.partyName !== ""
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Status</SelectLabel>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="org">Organization</SelectItem>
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
            {form.state.values.partyName && (
              <div className="mt-4 space-y-2">
                <Label>Party Name</Label>
                <div className="flex items-center justify-between rounded-md border px-3 py-2">
                  <span>{form.state.values.partyName}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={form.state.isSubmitting}
                    onClick={() => setPartyDialogOpen(true)}
                  >
                    Edit Party Name
                  </Button>
                </div>
              </div>
            )}
          </div>
          <Dialog
            open={partyDialogOpen}
            onOpenChange={(isOpen) => {
              setPartyDialogOpen(isOpen);
              if (!isOpen && !form.state.values.partyName) {
                form.setFieldValue("role", "user");
              }
            }}
          >
            <DialogContent className="w-[420px]">
              <DialogHeader>
                <DialogTitle>Organization Details</DialogTitle>
                <DialogDescription>
                  Please enter the party/organization name.
                </DialogDescription>
              </DialogHeader>
              <form.Field name="partyName">
                {(field) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Party Name</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter party name"
                      disabled={form.state.isSubmitting}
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
                <DialogClose render={<Button>Done</Button>} />
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <form.Field name="password">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Password</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  placeholder="Enter password"
                  disabled={form.state.isSubmitting}
                  autoComplete="new-password"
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

          <form.Field name="confirmPassword">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Confirm Password</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  placeholder="Confirm password"
                  disabled={!form.state.canSubmit || form.state.isSubmitting}
                  autoComplete="new-password"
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
                disabled={!state.canSubmit || state.isSubmitting}
              >
                {state.isSubmitting && <Loader2 className="animate-spin" />}
                Create User
              </Button>
            )}
          </form.Subscribe>
        </form>
      </DialogContent>
    </Dialog>
  );
}

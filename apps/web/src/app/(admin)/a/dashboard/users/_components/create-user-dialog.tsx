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

export default function CreateUserDialog() {
  const router = useRouter();
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      schoolId: "",
      section: "",
      role: "user",
      year: 1,
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.admin.createUser(
        {
          email: value.email,
          password: value.password,
          name: value.name,
          //@ts-ignore
          role: value.role,
          data: {
            // party: value.partyName,
            year: value.year,
            schoolId: value.schoolId,
            section: value.section,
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
          password: z
            .string({ error: "Password is required" })
            .min(8, "Password must be at least 8 characters"),
          confirmPassword: z.string({
            error: "Please confirm your password",
          }),
          schoolId: z.string().min(1, "School ID is required"),
          section: z.string().min(1, "Section is required"),
          year: z
            .number({ error: "Year must be a number" })
            .int("Year must be an integer")
            .min(1, "Year is required"),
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
      <DialogContent>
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
          <div className="flex w-full items-center gap-3">
            <form.Field name="name">
              {(field) => (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <div className="flex w-full flex-col gap-2">
                      <Label htmlFor={field.name}>Full Name</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        placeholder="Enter full name"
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
            <form.Field name="email">
              {(field) => (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <div className="flex w-full flex-col gap-2">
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
                    <div className="flex w-full flex-col gap-2">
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
                    <div className="flex w-full flex-col gap-2">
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
          <form.Field name="password">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Password</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      placeholder="Enter password"
                      disabled={isSubmitting}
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
              </form.Subscribe>
            )}
          </form.Field>

          <form.Field name="confirmPassword">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Confirm Password</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      placeholder="Confirm password"
                      disabled={isSubmitting}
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
              </form.Subscribe>
            )}
          </form.Field>

          <form.Subscribe>
            {(state) => (
              <Button
                variant="outline"
                className="mt-2 ml-auto"
                disabled={form.state.isSubmitting}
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

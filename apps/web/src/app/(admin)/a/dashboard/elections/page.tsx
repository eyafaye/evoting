"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Calendar,
  Edit,
  Pause,
  Play,
  Plus,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import z from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import Loader from "@/components/loader";

import { ElectionStatus } from "../../../../../../../server/prisma/generated/enums";

const getStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-800 border-green-200";
    case "scheduled":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "completed":
      return "bg-gray-100 text-gray-800 border-gray-200";
    case "draft":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const positions = [
  { value: "president", label: "President" },
  { value: "vice-president", label: "Vice President" },
  { value: "secretary", label: "Secretary" },
  { value: "treasurer", label: "Treasurer" },
  { value: "auditor", label: "Auditor" },
  { value: "pro", label: "Public Relations Officer (PRO)" },
  { value: "senator", label: "Senator" },
  { value: "governor", label: "Governor" },
  { value: "vice-governor", label: "Vice Governor" },
  { value: "representative", label: "Representative" },
  { value: "board-member", label: "Board Member" },
];

export default function ElectionsPage() {
  const qc = useQueryClient();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);

  const { data, isLoading, isError } = useQuery(
    trpc.election.get.all.queryOptions()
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
      onSubmit: z.object({
        title: z.string().min(1, "Election title is required"),
        description: z.string().min(1, "Description is required"),
        startDate: z.string().min(1, "Start date is required"),
        endDate: z.string().min(1, "End date is required"),
        status: z.enum(ElectionStatus),
        positions: z
          .array(z.string())
          .min(1, "At least one position is required"),
      }),
    },
  });

  if (isLoading) return <Loader />;

  if (isError || !data) {
    return (
      <div className="container mx-auto grid h-[calc(100vh-10rem)] place-items-center">
        <p className="text-destructive">Failed to load data</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Election Management
          </h2>
          <p className="text-gray-600">
            Create and manage university elections
          </p>
        </div>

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
              <div className="grid grid-cols-2 gap-4">
                <form.Field name="startDate">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Start Date</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="date"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={form.state.isSubmitting}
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
                </form.Field>

                <form.Field name="endDate">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>End Date</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="date"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        disabled={form.state.isSubmitting}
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
                      onValueChange={(
                        val: { value: string; label: string }[]
                      ) => field.handleChange(val.map((v) => v.value))}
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
      </div>

      <div className="grid gap-6">
        {data.map((election) => (
          <Card key={election.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-xl">{election.title}</CardTitle>
                  <CardDescription>{election.description}</CardDescription>
                </div>
                <Badge
                  className={getStatusColor(election.status)}
                  variant="outline"
                >
                  {election.status.charAt(0).toUpperCase() +
                    election.status.slice(1)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(election.startDate).toLocaleDateString()} -{" "}
                    {new Date(election.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="h-4 w-4" />
                  <span>{election.totalVotes} votes</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Settings className="h-4 w-4" />
                  <span>{election.positions.length} positions</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <BarChart3 className="h-4 w-4" />
                  {/* <span>{election.candidates} candidates</span> */}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {election.positions.map((position) => (
                  <Badge
                    key={position.id}
                    variant="secondary"
                    className="text-xs"
                  >
                    {position.name}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between border-t pt-2">
                <div className="flex space-x-2">
                  {election.status === "COMPLETED" && (
                    <Button
                      size="sm"
                      // onClick={() =>
                      //   handleStatusChange(election.id, "scheduled")
                      // }
                    >
                      <Play className="mr-1 h-4 w-4" />
                      Schedule
                    </Button>
                  )}
                  {election.status === "UPCOMING" && (
                    <Button
                      size="sm"
                      // onClick={() => handleStatusChange(election.id, "active")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Play className="mr-1 h-4 w-4" />
                      Start
                    </Button>
                  )}
                  {election.status === "ACTIVE" && (
                    <Button
                      size="sm"
                      variant="outline"
                      // onClick={() =>
                      //   handleStatusChange(election.id, "completed")
                      // }
                    >
                      <Pause className="mr-1 h-4 w-4" />
                      End
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    <Edit className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  // onClick={() => handleDeleteElection(election.id)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <p className="text-lg text-gray-500">No elections created yet.</p>
            <p className="mt-2 text-gray-400">
              Create your first election to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

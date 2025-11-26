"use client";

import * as React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  BuildingIcon,
  Copy,
  Image,
  Loader2,
  MoreHorizontal,
  Pen,
  PenBox,
  Trash,
} from "lucide-react";
import { toast } from "sonner";

import { UserRole } from "@/lib/enums";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

import type { Candidate } from "../../../../../../../../server/prisma/generated/client";
import UpdateCandidateDialog from "./update-candidate-dialog";

export const columns: ColumnDef<Candidate>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          {row.original.imageUrl ? (
            <img
              src={`http://localhost:3000${row.original.imageUrl}`}
              alt={`${row.original.name} photo`}
              className="w-12 h-12 object-cover rounded-full border-2 border-gray-200 shadow-sm"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-500 border-2 border-gray-200 shadow-sm flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {row.original.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="font-semibold">{row.original.name}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "bio",
    header: "Bio",
    cell: ({ row }) => {
      const maxLength = 50;
      const text = row.original.bio;
      const truncated =
        text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
      return (
        <Tooltip>
          <TooltipTrigger>{truncated}</TooltipTrigger>
          <TooltipContent className="max-w-lg">{text}</TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "studentId",
    header: "ID",
  },
  {
    accessorKey: "yearAndCourse",
    header: "Year and Course",
  },
  {
    accessorKey: "contact",
    header: "Contact",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const candidate = row.original;
      const qc = useQueryClient();
      const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
      const [editDialogOpen, setEditDialogOpen] = React.useState(false);

      const { mutateAsync: mutateAsyncRemove, isPending: isPendingRemoval } =
        useMutation(trpc.candidate.delete.id.mutationOptions());

      return (
        <React.Fragment>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" className="mx-auto h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuGroupLabel>Actions</DropdownMenuGroupLabel>
                <DropdownMenuItem onClick={() => setEditDialogOpen(true)}>
                  <Pen />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  closeOnClick={false}
                  variant="destructive"
                  disabled={isPendingRemoval}
                  onClick={async () => {
                    await mutateAsyncRemove(
                      { id: candidate.id },
                      {
                        onSuccess: () => {
                          qc.invalidateQueries({
                            queryKey:
                              trpc.candidate.get.byOrganization.queryKey({
                                organizationId: candidate.organizationId,
                              }),
                          });
                          toast.success("Candidate deleted successfully");
                        },
                        onError: (error) => {
                          console.error(error);
                          toast.error(error.message);
                        },
                      }
                    );
                  }}
                >
                  {isPendingRemoval ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Trash />
                  )}
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <UpdateCandidateDialog
            data={candidate}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            menuTriggerRef={menuTriggerRef}
          />
        </React.Fragment>
      );
    },
  },
];

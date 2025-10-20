"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

import type {
  Candidate,
  Election,
  ElectionCandidate,
  Organization,
  OrganizationMember,
  Position,
  User,
  Vote,
} from "../../../../../../../../server/prisma/generated/client";
import DetailsDialog from "./details-dialog";

type Data = Election & {
  electionCandidate: Array<
    ElectionCandidate & {
      position: Position;
      candidate: Candidate;
      votes: Array<Vote>;
    }
  >;
  positions: Array<Position>;
  organization: Organization & {
    members: Array<OrganizationMember>;
  };
  vote: Array<Vote>
};

export const columns: ColumnDef<Data>[] = [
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
    accessorKey: "title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2 font-semibold">
          {row.original.title}
        </div>
      );
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const maxLength = 50;
      const text = row.original.description;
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
    accessorKey: "status",
    header: "Status",
  },
  {
    accessorKey: "startDate",
    header: "Start Date",
    cell: ({ row }) => {
      return new Date(row.original.startDate).toLocaleDateString();
    },
  },
  {
    accessorKey: "endDate",
    header: "End Date",
    cell: ({ row }) => {
      return new Date(row.original.endDate).toLocaleDateString();
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleDateString();
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const election = row.original;
      const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
      const [details, setDetails] = React.useState(false);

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
                <DropdownMenuItem onClick={() => setDetails(true)}>
                  <Eye />
                  <span>View</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DetailsDialog
            election={election}
            open={details}
            onOpenChange={setDetails}
            menuTriggerRef={menuTriggerRef}
          />
        </React.Fragment>
      );
    },
  },
];

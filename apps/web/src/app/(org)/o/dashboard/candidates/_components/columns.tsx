"use client";

import * as React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  BuildingIcon,
  Copy,
  Image,
  MoreHorizontal,
  Pen,
  PenBox,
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
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

import type { User } from "../../../../../../../../server/prisma/generated/client";

export const columns: ColumnDef<User>[] = [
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
  // {
  //   accessorKey: "id",
  //   header: "ID",
  //   cell: ({ row }) => {
  //     const id = row.original.id;
  //     return (
  //       <div
  //         className="text-muted-foreground hover:text-primary max-w-[120px] cursor-pointer truncate"
  //         onClick={() => {
  //           navigator.clipboard.writeText(id);
  //           toast("Copied to clipboard");
  //         }}
  //         title={id}
  //       >
  //         {id}
  //       </div>
  //     );
  //   },
  // },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2 font-semibold">
          {row.original.name}
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "schoolId",
    header: "ID",
  },
  {
    accessorKey: "year",
    header: "Year Level",
  },
  {
    accessorKey: "role",
    header: "Role",
  },
  // {
  //   accessorKey: "emailVerified",
  //   header: "Verified",
  //   cell: ({ row }) => {
  //     const verified = row.original.emailVerified;
  //     return (
  //       <Badge
  //         variant={verified ? "default" : "secondary"}
  //         className={
  //           verified
  //             ? "bg-green-500/10 text-green-500"
  //             : "bg-yellow-500/10 text-yellow-500"
  //         }
  //       >
  //         {verified ? "Verified" : "Unverified"}
  //       </Badge>
  //     );
  //   },
  // },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleDateString();
    },
  },
  // {
  //   id: "actions",
  //   cell: ({ row }) => {
  //     const user = row.original;
  //     const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
  //     const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  //     const [orgDialogOpen, setOrgDialogOpen] = React.useState(false);

  //     return (
  //       <React.Fragment>
  //         <DropdownMenu>
  //           <DropdownMenuTrigger
  //             render={
  //               <Button variant="ghost" className="mx-auto h-8 w-8 p-0">
  //                 <span className="sr-only">Open menu</span>
  //                 <MoreHorizontal className="h-4 w-4" />
  //               </Button>
  //             }
  //           />
  //           <DropdownMenuContent>
  //             <DropdownMenuGroup>
  //               <DropdownMenuGroupLabel>Actions</DropdownMenuGroupLabel>
  //               <DropdownMenuItem onClick={() => setEditDialogOpen(true)}>
  //                 <Pen />
  //                 <span>Edit</span>
  //               </DropdownMenuItem>
  //               <DropdownMenuItem onClick={() => setOrgDialogOpen(true)}>
  //                 <BuildingIcon />
  //                 <span>Organizations</span>
  //               </DropdownMenuItem>
  //             </DropdownMenuGroup>
  //           </DropdownMenuContent>
  //         </DropdownMenu>
  //         <UpdateUserDialog
  //           user={user}
  //           open={editDialogOpen}
  //           onOpenChange={setEditDialogOpen}
  //           menuTriggerRef={menuTriggerRef}
  //         />
  //         {user.role !== UserRole.ADMIN && (
  //           <OrganizationsDialog
  //             userId={user.id}
  //             open={orgDialogOpen}
  //             onOpenChange={setOrgDialogOpen}
  //             menuTriggerRef={menuTriggerRef}
  //             userRole={user.role}
  //           />
  //         )}
  //       </React.Fragment>
  //     );
  //   },
  // },
];

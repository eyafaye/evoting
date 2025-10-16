"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import type { OrganizationMember } from "../../../../../../../../../server/prisma/generated/client";

type Data = Omit<OrganizationMember, "joinedAt"> & {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
  joinedAt: Date;
};

export const membersColumns: ColumnDef<Data>[] = [
  {
    accessorKey: "role",
    header: "Role",
  },
  {
    header: "Name",
    accessorFn: (row) => row.user.name, // use accessorFn for nested properties
  },
  {
    accessorKey: "joinedAt",
    header: "Date Added",
    cell: ({ row }) => {
      return new Date(row.original.joinedAt).toLocaleDateString();
    },
  },
];

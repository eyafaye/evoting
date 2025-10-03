"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

type Data = {
  userId: string;
  name: string;
  email: string;
  bio: string;
  position: string;
  createdAt: Date;
  updatedAt: Date;
};

export const columns: ColumnDef<Data>[] = [
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "bio",
    header: "Bio",
  },
  {
    accessorKey: "position",
    header: "Position",
  },
];

"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import type { Candidate } from "../../../../../../../../../server/prisma/generated/client";

type Data = Omit<Candidate, "createdAt" | "updatedAt"> & {
  createdAt: Date;
  updatedAt: Date;
};

export const columns: ColumnDef<Data>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "contact",
    header: "Contact",
  },
  {
    accessorKey: "yearAndCourse",
    header: "Year and Course",
  },
  {
    accessorKey: "bio",
    header: "Bio",
  },
];

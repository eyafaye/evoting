"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
    cell: ({ row }) => {
      const maxLength = 30;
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
];

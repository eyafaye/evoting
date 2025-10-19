"use client";

import React from "react";
import { BellIcon } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function Restricted() {
  return (
    <Empty className="size-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BellIcon />
        </EmptyMedia>
        <EmptyTitle>Access Restricted</EmptyTitle>
        <EmptyDescription>
          You don’t have admin privileges in this organization.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

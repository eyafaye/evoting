import React from "react";
import Link from "next/link";
import {
  BarChart3Icon,
  Building2Icon,
  ChevronRightIcon,
  InfoIcon,
  LockIcon,
  ScrollTextIcon,
  ShieldAlertIcon,
  UsersIcon,
  VoteIcon,
} from "lucide-react";

import type { Links } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

export type LinkItem = Links[number] & {
  disabled?: boolean;
};

const items: LinkItem[] = [
  {
    url: "#",
    title: "General Election",
    icon: VoteIcon,
    disabled: true,
  },
  {
    url: "#",
    title: "Organization Management",
    icon: Building2Icon,
    disabled: true,
  },
  {
    url: "#",
    title: "Voter Management",
    icon: UsersIcon,
    disabled: true,
  },
  {
    url: "#",
    title: "Security & Privacy",
    icon: LockIcon,
    disabled: true,
  },
  {
    url: "#",
    title: "Results & Reports",
    icon: BarChart3Icon,
    disabled: true,
  },
  {
    url: "/a/dashboard/settings/rules-and-regulations",
    title: "Rules & Regulations",
    icon: ScrollTextIcon,
  },
  {
    url: "/a/dashboard/settings/about",
    title: "About",
    icon: InfoIcon,
  },
];

export default function SettingsPage() {
  return (
    <div className="container w-full space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
      </div>
      {items.map((item) => (
        <Item
          asChild
          key={item.title}
          variant="outline"
          className={cn(item.disabled && "cursor-not-allowed")}
        >
          <Link href={item.url}>
            <ItemMedia variant="icon">
              <item.icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{item.title}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4" />
            </ItemActions>
          </Link>
        </Item>
      ))}
    </div>
  );
}

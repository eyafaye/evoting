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
  User2,
  UsersIcon,
  VoteIcon,
} from "lucide-react";

import type { Links } from "@/lib/types";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import type { LinkItem } from "@/app/(admin)/a/dashboard/settings/page";
import { cn } from "@/lib/utils";

const items: LinkItem[] = [
  {
    url: "#",
    title: "Account",
    icon: User2,
    disabled: true,
  },
  {
    url: "#",
    title: "Password",
    icon: LockIcon,
    disabled: true,
  },
  {
    url: "/u/dashboard/settings/rules-and-regulations",
    title: "Rules & Regulations",
    icon: ScrollTextIcon,
  },
  {
    url: "/u/dashboard/settings/about",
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

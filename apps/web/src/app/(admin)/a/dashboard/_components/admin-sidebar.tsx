import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3Icon,
  BoxIcon,
  BuildingIcon,
  HomeIcon,
  Settings,
  UsersIcon,
} from "lucide-react";

import type { Links } from "@/lib/types";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items: Links = [
  { url: "/a/dashboard", title: "Dashboard", icon: HomeIcon },
  { url: "/a/dashboard/elections", title: "Elections", icon: BoxIcon },
  { url: "/a/dashboard/users", title: "Users", icon: UsersIcon },
  { url: "/a/dashboard/results", title: "Results", icon: BarChart3Icon },
  {
    url: "/a/dashboard/organizations",
    title: "Organizations",
    icon: BuildingIcon,
  },
  {
    url: "/a/dashboard/settings",
    title: "Settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  return (
    <Sidebar className="border-none">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/a/dashboard">
                <div className="bg-background flex aspect-square size-8 items-center justify-center overflow-hidden rounded-full p-1">
                  <Image
                    src="/images/logo.png"
                    alt="Logo"
                    width={32}
                    height={32}
                  />
                </div>
                <div className="grid flex-1 text-left text-lg leading-tight">
                  <span className="truncate font-semibold">eBoto</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    size="lg"
                    className="p-4 text-base"
                    isActive={usePathname() === item.url}
                    asChild
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

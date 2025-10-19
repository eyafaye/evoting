"use client";

import React from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Loader from "@/components/loader";
import UserMenu from "@/components/user-menu";

import { OrgSidebar } from "./_components/org-sidebar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (!isPending && (!session || session.user.role !== "org")) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  if (isPending) return <Loader />;

  if (!session || session.user.role !== "org") return <Loader />;

  return (
    <SidebarProvider>
      <OrgSidebar />
      <SidebarInset>
        <header className="bg-primary flex h-14 shrink-0 items-center gap-2">
          <div className="flex flex-1 items-center gap-2 px-3">
            <SidebarTrigger className="text-primary-foreground" />
          </div>
          <div className="ml-auto px-3">
            <UserMenu />
          </div>
        </header>
        <div className="flex max-h-[calc(100vh_-_56px)] flex-1 flex-col items-center gap-4 overflow-y-auto p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

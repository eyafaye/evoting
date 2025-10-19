"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Loader from "@/components/loader";

import UserHeader from "./_components/user-header";
import { UserSidebar } from "./_components/user-sidebar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (!isPending && (!session || session.user.role !== "user")) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  if (isPending) return <Loader />;

  if (!session || session.user.role !== "user") return <Loader />;

  return (
    <SidebarProvider>
      <UserSidebar />
      <SidebarInset>
        <UserHeader />
        <div className="flex max-h-[calc(100vh_-_56px)] flex-1 flex-col items-center gap-4 overflow-y-auto p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

"use client";

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Header, { type Links } from "@/components/header";
import Loader from "@/components/loader";

import { AdminSidebar } from "./_components/admin-sidebar";
import UserMenu from "@/components/user-menu";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <Loader />;

  if (!session || session.user.role !== "admin") return router.push("/login");

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <header className="bg-primary flex h-14 shrink-0 items-center gap-2">
          <div className="flex flex-1 items-center gap-2 px-3">
            <SidebarTrigger className="text-primary-foreground" />
          </div>
          <div className="ml-auto px-3">
            <UserMenu />
          </div>
        </header>
        <div className="flex flex-1 flex-col items-center gap-4 p-6 max-h-[calc(100vh_-_56px)] overflow-y-auto">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

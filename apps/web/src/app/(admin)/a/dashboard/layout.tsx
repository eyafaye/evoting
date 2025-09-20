"use client";

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import Header, { type Links } from "@/components/header";
import Loader from "@/components/loader";

const links: Links = [
  { href: "/a/dashboard/elections", label: "Elections" },
  { href: "/a/dashboard/users", label: "Users" },
];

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
    <main>
      <Header links={links} />
      <div className="flex items-center justify-center p-6 ">{children}</div>
    </main>
  );
}

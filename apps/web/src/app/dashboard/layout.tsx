import { headers } from "next/headers";
import { redirect } from "next/navigation";

import Header from "@/components/header";

import { auth } from "../../../../server/src/lib/auth";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // if (!session) {
  //   redirect("/login");
  // }

  return (
    <main>
      <Header />
      <div className="flex items-center justify-center p-6">{children}</div>
    </main>
  );
}

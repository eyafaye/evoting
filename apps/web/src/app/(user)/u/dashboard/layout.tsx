import Header, { type Links } from "@/components/header";

const links: Links = [
  { href: "/u/dashboard/vote", label: "Vote" },
  { href: "#", label: "Results" },
];

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main>
      <Header links={links} />
      <div className="flex items-center justify-center p-6">{children}</div>
    </main>
  );
}

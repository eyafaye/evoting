import Main from "./_components/main";

export default async function ElectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <div className="min-h-screen w-full">
      <Main id={slug} />
    </div>
  );
}

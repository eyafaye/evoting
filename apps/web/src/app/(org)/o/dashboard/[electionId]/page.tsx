import Page from "./_components";

export default async function ElectionPage({
  params,
}: {
  params: Promise<{ electionId: string }>;
}) {
  const { electionId } = await params;
  return <Page id={electionId} />;
}

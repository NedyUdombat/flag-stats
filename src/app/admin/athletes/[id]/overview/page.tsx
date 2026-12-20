import { renderAthleteWorkspacePage } from "../workspace-page";

export default async function WorkspaceOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return renderAthleteWorkspacePage(id, { tab: "overview" });
}

import { renderTournamentWorkspacePage } from "../workspace-page";

export default async function WorkspaceOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return renderTournamentWorkspacePage(id, { tab: "overview" });
}

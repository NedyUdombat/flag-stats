import { renderTeamWorkspacePage } from "../workspace-page";

export const metadata = { title: "Team Overview" };

export default async function WorkspaceOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return renderTeamWorkspacePage(id, { tab: "overview" });
}

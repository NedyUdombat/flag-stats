import { notFound, redirect } from "next/navigation";
import { WorkspaceOverview } from "@/containers/Admin/Workspace/workspace-overview";
import { getCurrentUser } from "@/features/users/user.service";
import {
  getWorkspaceDashboard,
  requireWorkspace,
} from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrganizationOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, "organization", id);
  const data = await getWorkspaceDashboard(user, workspace);
  return <WorkspaceOverview workspace={workspace} data={data} />;
}

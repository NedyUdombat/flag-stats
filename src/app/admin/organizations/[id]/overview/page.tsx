import { redirect } from "next/navigation";
import { WorkspaceOverview } from "@/containers/Admin/Workspace/workspace-overview";
import { getCurrentUser } from "@/features/users/user.service";
import {
  getOrganizationWorkspaceForUser,
  getWorkspaceDashboard,
} from "@/features/workspaces/workspace.service";

export default async function OrganizationOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await getOrganizationWorkspaceForUser(user, id);
  const data = await getWorkspaceDashboard(user, workspace);
  return <WorkspaceOverview workspace={workspace} data={data} />;
}

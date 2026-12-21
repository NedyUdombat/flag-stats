import { redirect } from "next/navigation";
import { WorkspaceRecords } from "@/containers/Admin/Workspace/workspace-records";
import { getCurrentUser } from "@/features/users/user.service";
import {
  getOrganizationWorkspaceForUser,
  getWorkspaceFixtures,
} from "@/features/workspaces/workspace.service";

export const metadata = { title: "Workspace fixtures" };

export default async function OrganizationWorkspaceFixturesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await getOrganizationWorkspaceForUser(user, id);
  const fixtures = await getWorkspaceFixtures(workspace, "upcoming", 200);
  return (
    <WorkspaceRecords
      workspace={workspace}
      fixtures={fixtures}
      mode="fixtures"
    />
  );
}

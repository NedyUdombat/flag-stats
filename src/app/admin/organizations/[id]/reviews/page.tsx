import { notFound, redirect } from "next/navigation";
import { WorkspaceRecords } from "@/containers/Admin/Workspace/workspace-records";
import { getCurrentUser } from "@/features/users/user.service";
import {
  getWorkspaceFixtures,
  requireWorkspace,
} from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metadata = { title: "Workspace review queue" };

export default async function OrganizationWorkspaceReviewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, "organization", id);
  const fixtures = await getWorkspaceFixtures(workspace, "pending", 200);
  return (
    <WorkspaceRecords
      workspace={workspace}
      fixtures={fixtures}
      mode="reviews"
    />
  );
}

import { redirect } from "next/navigation";
import { WorkspaceLobby } from "@/containers/Admin/Workspace/workspace-lobby";
import { getCurrentUser } from "@/features/users/user.service";
import { listUserWorkspaces } from "@/features/workspaces/workspace.service";

export const metadata = { title: "Workspace" };

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [{ tab }, workspaces] = await Promise.all([
    searchParams,
    listUserWorkspaces(user),
  ]);

  return (
    <WorkspaceLobby
      workspaces={workspaces}
      platformAdmin={user.platformRole === "super_admin"}
      user={user}
      tab={tab}
    />
  );
}

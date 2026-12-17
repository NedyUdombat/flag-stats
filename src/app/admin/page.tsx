import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceLobby } from "@/containers/Admin/Workspace/workspace-lobby";
import { getCurrentUser } from "@/features/users/user.service";
import { listUserWorkspaces } from "@/features/workspaces/workspace.service";

export const metadata = { title: "Your workspaces" };

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [workspaces, cookieStore] = await Promise.all([
    listUserWorkspaces(user),
    cookies(),
  ]);
  const saved = cookieStore.get("flagstats_active_workspace")?.value;
  const selected = workspaces.find(
    (workspace) => `${workspace.type}:${workspace.id}` === saved,
  );
  if (selected) redirect(selected.href);
  return <WorkspaceLobby workspaces={workspaces} userId={user.id} />;
}

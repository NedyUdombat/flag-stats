import { redirect } from "next/navigation";
import { AdminShell } from "@/containers/Admin/components/admin-shell";
import { getCurrentUser } from "@/features/users/user.service";
import { listUserWorkspaces } from "@/features/workspaces/workspace.service";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  const workspaces = await listUserWorkspaces(user);
  return (
    <AdminShell user={user} workspaces={workspaces}>
      {children}
    </AdminShell>
  );
}

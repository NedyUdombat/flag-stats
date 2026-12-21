"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "./workspace.service";
import type { WorkspaceType } from "./workspace.types";

const WORKSPACE_TYPES = new Set<WorkspaceType>([
  "team",
  "league",
  "organization",
  "athlete",
  "tournament",
]);

export async function activateWorkspace(formData: FormData) {
  const type = String(formData.get("type") ?? "") as WorkspaceType;
  const id = String(formData.get("id") ?? "");
  if (!WORKSPACE_TYPES.has(type) || !id) redirect("/admin");

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, type, id);
  redirect(workspace.href);
}

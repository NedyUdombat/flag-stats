"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "./workspace.service";
import type { WorkspaceType } from "./workspace.types";

const WORKSPACE_TYPES = new Set<WorkspaceType>([
  "team",
  "league",
  "organization",
  "athlete",
]);

export async function activateWorkspace(formData: FormData) {
  const type = String(formData.get("type") ?? "") as WorkspaceType;
  const id = String(formData.get("id") ?? "");
  if (!WORKSPACE_TYPES.has(type) || !id) redirect("/admin");

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, type, id);
  const cookieStore = await cookies();
  cookieStore.set(
    "flagstats_active_workspace",
    `${workspace.type}:${workspace.id}`,
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    },
  );
  redirect(workspace.href);
}

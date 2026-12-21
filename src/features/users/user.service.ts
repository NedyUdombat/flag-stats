import "server-only";

import { cache } from "react";

import { createServerClient } from "@/lib/supabase/server";
import type { CurrentUser } from "@/types/users/types";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, avatar_url, platform_role, deleted_at, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role, organization_id, league_id, team_id")
      .eq("user_id", user.id),
  ]);

  if (profile?.deleted_at) return null;

  const organizationIds = (roleRows ?? [])
    .filter((row) => row.role === "federation_admin" && row.organization_id)
    .map((row) => row.organization_id as string);
  const { data: inheritedLeagues } = organizationIds.length
    ? await supabase
        .from("leagues")
        .select("id")
        .in("organization_id", organizationIds)
        .is("deleted_at", null)
    : { data: [] as { id: string }[] };

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? user.user_metadata?.full_name ?? null,
    avatarUrl: profile?.avatar_url ?? null,
    platformRole: profile?.platform_role ?? "user",
    createdAt: profile?.created_at ?? null,
    roles: (roleRows ?? []).map((r) => ({
      role: r.role,
      organizationId: r.organization_id,
      leagueId: r.league_id,
      teamId: r.team_id,
    })),
    inheritedLeagueIds: (inheritedLeagues ?? []).map((league) => league.id),
  };
});

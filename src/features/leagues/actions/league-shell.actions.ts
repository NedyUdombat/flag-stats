"use server";

import { runCreate } from "@/features/entities/run-create";
import { logServerError } from "@/lib/errors";
import { canCreateLeagueShell } from "@/lib/permissions";
import {
  CreateAdminLeagueSchema,
  readCreateLeagueShellForm,
} from "../league.schema";
import { createLeague } from "../league.service";
import type { LeagueActionState } from "../league.types";
import { sendLeagueAdminInvitation } from "../league-invitation.service";

export async function createLeagueShellAction(
  _prev: LeagueActionState,
  fd: FormData,
): Promise<LeagueActionState> {
  let invitationSent: boolean | undefined;

  return runCreate({
    kind: "league",
    schema: CreateAdminLeagueSchema,
    raw: readCreateLeagueShellForm(fd),
    allowed: canCreateLeagueShell,
    create: ({ adminEmail: _adminEmail, ...leagueInput }) =>
      createLeague(leagueInput),
    // Preserve the league admin entry point's existing 30 creations/day allowance.
    rateLimit: { key: "league-shell", limit: 30, windowSeconds: 86400 },
    afterCreate: async ({ id, data, user }) => {
      if (!data.adminEmail) return;

      try {
        const result = await sendLeagueAdminInvitation({
          leagueId: id,
          leagueName: data.name,
          email: data.adminEmail,
          invitedByName: user.fullName ?? null,
        });

        invitationSent = result.ok && result.emailSent;
      } catch (error) {
        // The league already exists; invitation errors must not fail creation.
        logServerError("league.shell.invitation", error);
        invitationSent = false;
      }
    },
    redirectTo: ({ id, data }) =>
      `/admin/leagues/${id}?tab=admins&created=1${
        data.adminEmail ? `&sent=${invitationSent ? "1" : "0"}` : ""
      }`,
  });
}

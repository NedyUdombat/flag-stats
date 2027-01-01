"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { canManageTeam, canRestoreTournament } from "@/lib/permissions";
import { rateKey, rateLimit } from "@/lib/rate-limit";
import { fieldErrorsFrom } from "../../entities/shared";
import { TOURNAMENT_STATUSES } from "../tournament.constants";
import {
  CreateTournamentWithStructureSchema,
  readUpdateTournamentForm,
  UpdateTournamentSchema,
} from "../tournament.schema";
import {
  advanceTournamentStage,
  assignTournamentStageTeams,
  createTournamentWithStructure,
  generateNextKnockoutRoundService,
  generateStageFixturesService,
  requestRegistrationWithCodeService,
  restoreTournament,
  rotateJoinCodeService,
  setTournamentStatus,
  softDeleteTournament,
  updateTournament,
} from "../tournament.service";
import {
  type TournamentActionState,
  tournamentError,
  tournamentOk,
} from "../tournament.types";

const denied = tournamentError("You don't have permission to do that.");
const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
const refresh = (id: string) => {
  revalidatePath(`/admin/tournaments/${id}`);
  revalidatePath("/admin");
};

export async function createTournamentAction(
  _prev: TournamentActionState,
  fd: FormData,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return denied;

  const raw = Object.fromEntries(fd.entries());
  const tiebreakers = fd.getAll("tiebreakers");
  // Parse fields including structure template, legs, visibility, etc.
  const parsed = CreateTournamentWithStructureSchema.safeParse({
    ...raw,
    tiebreakers,
  });
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    const fieldErrors: Record<string, string> = Object.fromEntries(
      Object.entries(flattened)
        .filter(([_, errs]) => errs && errs.length > 0)
        .map(([key, errs]) => [key, errs?.[0]]), // Takes the first error message per field
    );

    return {
      status: "error",
      message: "Please fix the validation errors below.",
      fieldErrors,
    };
  }

  const res = await createTournamentWithStructure(parsed.data);

  if (!res.ok)
    return tournamentError(res.error?.message || "Error creating tournament.");

  const newTournamentId = res.data;

  revalidatePath("/admin");
  tournamentOk("Tournament created successfully.");
  redirect(`/admin/tournaments/${newTournamentId}/structure`);
}

export async function generateFixturesAction(
  tournamentId: string,
  stageId: string,
  startDate: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return denied;

  const res = await generateStageFixturesService(stageId, startDate);
  if (!res.ok) return tournamentError(res.message);

  revalidatePath(`/admin/tournaments/${tournamentId}/structure`);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return tournamentOk("Fixtures generated successfully.");
}

export async function assignStageTeamsAction(
  tournamentId: string,
  stageId: string,
  assignments: {
    team_id: string;
    group_label: string | null;
    seed: number | null;
  }[],
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return denied;
  if (!Array.isArray(assignments) || assignments.length === 0) {
    return tournamentError("Select at least one approved team.");
  }
  const res = await assignTournamentStageTeams(stageId, assignments);
  if (!res.ok) return tournamentError(res.message);
  revalidatePath(`/admin/tournaments/${tournamentId}/structure`);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return tournamentOk("Stage team assignments saved.");
}

export async function advanceTournamentStageAction(
  tournamentId: string,
  stageId: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return denied;
  const res = await advanceTournamentStage(stageId);
  if (!res.ok) return tournamentError(res.message);
  revalidatePath(`/admin/tournaments/${tournamentId}/structure`);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return tournamentOk(
    `${res.count} qualified teams advanced to the knockout stage.`,
  );
}

export async function generateNextKnockoutRoundAction(
  tournamentId: string,
  stageId: string,
  startDate: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return denied;
  const res = await generateNextKnockoutRoundService(stageId, startDate);
  if (!res.ok) return tournamentError(res.message);
  revalidatePath(`/admin/tournaments/${tournamentId}/structure`);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return tournamentOk(
    `${res.count} fixtures generated for the next knockout round.`,
  );
}

export async function rotateJoinCodeAction(
  tournamentId: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user || !isUuid(tournamentId)) return denied;

  const res = await rotateJoinCodeService(tournamentId);
  if (!res.ok) return tournamentError("Error rotating join code.");

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return tournamentOk("Join code rotated.");
}

export async function joinTournamentWithCodeAction(
  teamId: string,
  code: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user || !isUuid(teamId) || !canManageTeam(user, teamId)) return denied;
  const normalizedCode = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(normalizedCode))
    return tournamentError("Enter a valid 10-character tournament code.");
  if (!(await rateLimit(rateKey("tournament-join-code", user.id), 10, 3600)))
    return tournamentError("Too many code attempts. Please try again later.");

  const res = await requestRegistrationWithCodeService(normalizedCode, teamId);
  if (!res.ok) return tournamentError("Error requesting tournament entry.");

  revalidatePath(`/admin/teams/${teamId}`);
  return tournamentOk("Successfully requested tournament entry!");
}

export async function updateTournamentAction(
  id: string,
  _prev: TournamentActionState,
  fd: FormData,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return tournamentError("Please sign in again.");
  const parsed = UpdateTournamentSchema.safeParse(readUpdateTournamentForm(fd));
  if (!parsed.success) return fieldErrorsFrom(parsed.error);
  const res = await updateTournament(id, parsed.data); // RLS + trigger decide
  if (!res.ok) return tournamentError(res.message);
  refresh(id);
  redirect(`/admin/tournaments/${id}?saved=1`);
}

export async function setTournamentStatusAction(
  id: string,
  status: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return tournamentError("Please sign in again.");
  if (!(TOURNAMENT_STATUSES as readonly string[]).includes(status))
    return denied;
  const res = await setTournamentStatus(id, status);
  if (!res.ok) return tournamentError(res.message);
  refresh(id);
  return tournamentOk();
}

export async function softDeleteTournamentAction(
  id: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!user) return tournamentError("Please sign in again.");
  const res = await softDeleteTournament(id);
  if (!res.ok) return tournamentError(res.message);
  refresh(id);
  redirect("/admin?tab=tournaments");
}

export async function restoreTournamentAction(
  id: string,
): Promise<TournamentActionState> {
  const user = await getCurrentUser();
  if (!canRestoreTournament(user)) return denied;
  const res = await restoreTournament(id);
  if (!res.ok) return tournamentError(res.message);
  refresh(id);
  return tournamentOk("Tournament restored.");
}

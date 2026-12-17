import type { WorkspaceType } from "@/features/workspaces/workspace.types";

const workspaceKey = (userId: string) => `flagstats:last-workspace:${userId}`;
const tournamentKey = (userId: string, type: WorkspaceType, id: string) =>
  `flagstats:current-tournament:${userId}:${type}:${id}`;

export function readLastWorkspace(userId: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(workspaceKey(userId));
}

export function rememberWorkspace(userId: string, value: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(workspaceKey(userId), value);
}

export function readCurrentTournament(
  userId: string,
  type: WorkspaceType,
  workspaceId: string,
): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(tournamentKey(userId, type, workspaceId));
}

export function rememberCurrentTournament(
  userId: string,
  type: WorkspaceType,
  workspaceId: string,
  tournamentId: string,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    tournamentKey(userId, type, workspaceId),
    tournamentId,
  );
}

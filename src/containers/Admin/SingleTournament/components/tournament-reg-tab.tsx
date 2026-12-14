import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import type { RegistrationRow } from "@/features/tournaments/tournament.types";
import { RegistrationsPanel } from "./registrations-panel";

interface Props {
  tournamentId: string;
  registrations: RegistrationRow[];
  status: TournamentStatus;
  joinCode: string | null;
  deleted: boolean;
  tournamentVisibility: string;
  availableTeams: { id: string; name: string; logoUrl?: string | null }[];
}

export function TournamentRegistrationTab({
  tournamentId,
  registrations,
  status,
  joinCode,
  deleted,
  tournamentVisibility,
  availableTeams,
}: Props) {
  return (
    <RegistrationsPanel
      tournamentId={tournamentId}
      registrations={registrations}
      canApprove={status === "registration_open" && !deleted}
      canRemove={!deleted && status !== "completed" && status !== "cancelled"}
      joinCode={joinCode}
      visibility={tournamentVisibility}
      availableTeams={availableTeams}
    />
  );
}

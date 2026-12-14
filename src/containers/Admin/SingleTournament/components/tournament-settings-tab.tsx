import { tournamentHasVerifiedResults } from "@/features/tournaments/tournament.service";
import type { CurrentUser } from "@/types/users/types";
import { TournamentDangerZone } from "../../Tournaments/danger-zone";
import type { TournamentDetail } from "./tournament-detail.types";

interface TournamentSettingsTab {
  user: CurrentUser;
  deleted: boolean;
  tournament: TournamentDetail;
}

export async function TournamentSettingsTab({
  user,
  deleted,
  tournament,
}: TournamentSettingsTab) {
  const tournamentId = tournament.id;

  const hasVerifiedResults = await tournamentHasVerifiedResults(tournamentId);
  return (
    <div className="space-y-6">
      {/* TODO: add things like start tournament end tournament etc etc manage turnament etc etc  */}
      <TournamentDangerZone
        tournamentId={tournamentId}
        leagueId={tournament.league_id}
        name={tournament.name}
        deleted={deleted}
        hasVerifiedResults={hasVerifiedResults}
        user={user}
      />
    </div>
  );
}

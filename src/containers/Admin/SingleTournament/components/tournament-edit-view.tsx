import Link from "next/link";
import { updateTournamentAction } from "@/features/tournaments/actions/tournament-manage.actions";
import {
  isStarted,
  type TournamentStatus,
} from "@/features/tournaments/tournament.constants";
import type { TournamentOptions } from "@/features/tournaments/tournament.types";
import { isPlatformAdmin } from "@/lib/permissions/scope";
import type { CurrentUser } from "@/types/users/types";
import { TournamentForm } from "../../Tournaments/tournament-form";
import type { TournamentDetail } from "./tournament-detail.types";

interface Props {
  tournament: TournamentDetail;
  user: CurrentUser;
  options: TournamentOptions;
}

export function TournamentEditView({ tournament, user, options }: Props) {
  const tournamentId = tournament.id;
  const status = tournament.status as TournamentStatus;

  return (
    <div className="space-y-6">
      <header className="border-b border-zs-line pb-5">
        <nav aria-label="Breadcrumb" className="mb-2 text-sm text-zs-muted">
          <Link href="/admin?tab=tournaments" className="hover:text-zs-ink">
            Tournaments
          </Link>
          <span className="mx-2" aria-hidden>
            /
          </span>
          <Link
            href={`/admin/tournaments/${tournamentId}`}
            className="hover:text-zs-ink"
          >
            {tournament.name}
          </Link>
          <span className="mx-2" aria-hidden>
            /
          </span>
          <span className="text-zs-ink">Edit</span>
        </nav>
        <h1 className="font-display text-4xl leading-none font-bold tracking-wide text-zs-ink uppercase">
          Edit tournament
        </h1>
      </header>
      <TournamentForm
        mode="edit"
        action={updateTournamentAction.bind(null, tournamentId)}
        options={options}
        locked={isStarted(status) && !isPlatformAdmin(user)}
        cancelHref={`/admin/tournaments/${tournamentId}`}
        initial={{
          leagueId: tournament.league_id,
          name: tournament.name,
          description: tournament.description ?? "",
          format: tournament.format,
          genderCategory: tournament.gender_category,
          ageGroup: tournament.age_group,
          season: tournament.season,
          startDate: tournament.start_date,
          endDate: tournament.end_date ?? "",
          maxTeams: tournament.max_teams?.toString() ?? "",
          rosterLimit: tournament.roster_limit?.toString() ?? "",
          pointsWin: String(tournament.points_win),
          pointsDraw: String(tournament.points_draw),
          pointsLoss: String(tournament.points_loss),
          visibility: tournament.visibility,
          template: tournament.template,
          legs: String(tournament.legs),
          tiebreakers: tournament.tiebreakers,
          groups: String(tournament.groups),
          advancePerGroup: String(tournament.advancePerGroup),
        }}
      />
    </div>
  );
}

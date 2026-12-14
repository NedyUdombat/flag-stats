import {
  ArrowLeftIcon,
  BoxesLinked,
  CalendarDaysIcon,
  PencilIcon,
  TrophyIcon,
} from "lucide-react";
import Link from "next/link";
import { TeamStatusBadges } from "@/containers/Admin/Teams/components/team-badges";
import { TeamLogo } from "@/containers/Admin/Teams/components/team-logo";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import { fmtDate, fmtRange } from "@/utils/date";
import { StatusControls } from "../../Tournaments/components/status-controls";
import type { TournamentDetail } from "./tournament-detail.types";

type TournamentDetailHeaderProps = {
  tournament: TournamentDetail;
  deleted: boolean;
  status: TournamentStatus;
  live: boolean;
};

export function TournamentDetailHeader({
  tournament,
  deleted,
  status,
  live,
}: TournamentDetailHeaderProps) {
  const tournamentId = tournament.id;

  return (
    <header className="space-y-4 sm:space-y-6">
      {/* Back navigation */}
      <Link
        href="/admin/tournaments"
        className="group inline-flex items-center gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-zs-muted transition-colors hover:text-accent-gold sm:text-[11px]"
      >
        <ArrowLeftIcon className="size-3.5 transition-transform group-hover:-translate-x-1" />
        All Tournaments
      </Link>
      <div className="flex min-w-0 flex-col gap-5 sm:gap-7 xl:flex-row xl:items-start xl:justify-between xl:gap-10">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-5">
          <div className="shrink-0">
            <TeamLogo
              className="rounded-md"
              name={tournament.name}
              logoUrl={tournament.logo_url}
              size="lg"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            {/* Name and mobile edit button */}
            <div className="flex min-w-0 items-start justify-between gap-2">
              <h1 className="min-w-0 wrap-break-word font-sans text-2xl font-bold uppercase leading-tight tracking-wide text-zs-ink sm:text-3xl lg:text-4xl">
                {tournament.name}
              </h1>

              {!deleted && (
                <Link
                  href={`/admin/tournaments/${tournamentId}?mode=edit`}
                  aria-label="Edit tournament"
                  title="Edit tournament"
                  className="flex size-9 shrink-0 items-center justify-center rounded-sm border border-accent-gold/20 bg-accent-gold/10 text-accent-gold transition-colors hover:bg-accent-gold/20 md:hidden"
                >
                  <PencilIcon className="size-4" />
                </Link>
              )}
            </div>

            {/* Status */}
            <div className="flex flex-wrap items-center gap-2">
              <TeamStatusBadges deleted={deleted} />
            </div>

            {/* League, season and dates */}
            <div className="flex flex-wrap items-center gap-3 font-data text-[11px] text-zs-muted">
              <div className="inline-flex items-center gap-1.5">
                <CalendarDaysIcon className="size-3 shrink-0 text-zs-muted" />

                <span>
                  {tournament.end_date
                    ? fmtRange(tournament.start_date, tournament.end_date)
                    : fmtDate(tournament.start_date)}
                </span>
              </div>
              {tournament.league && (
                <Link
                  href={`/admin/leagues/${tournament.league.id}`}
                  className="transition-colors hover:text-accent-gold inline-flex items-center gap-1.5"
                >
                  <TrophyIcon className="size-3 shrink-0 text-zs-muted" />
                  {tournament.league.name}
                </Link>
              )}
            </div>
          </div>
        </div>
        {!deleted && (
          <div className="grid w-full shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:w-72 xl:grid-cols-1">
            {/* Structure and fixtures */}
            <Link
              href={`/admin/tournaments/${tournamentId}/structure`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-slate-600/70 bg-white/[0.035] px-5 py-3 font-data text-center text-sm font-regular text-white transition-all hover:border-slate-400 hover:bg-white/[0.07] "
            >
              <BoxesLinked className="size-4 shrink-0" />
              Structure & Fixtures
            </Link>

            {/* Edit tournament */}
            <Link
              href={`/admin/tournaments/${tournamentId}?mode=edit`}
              className="inline-flex min-h-12 font-data items-center justify-center gap-2 rounded-md bg-accent-gold px-5 py-3 text-center text-sm font-regular text-[#090B10] shadow-sm shadow-accent-gold/10 transition-all hover:bg-accent-gold/90 hover:shadow-accent-gold/20"
            >
              <PencilIcon className="size-4 shrink-0" />
              Edit Tournament
            </Link>

            {/* Registration and status controls */}
            <div className="min-w-0 lg:col-span-1 col-span-2">
              <StatusControls
                tournamentId={tournamentId}
                status={status}
                // status={"registration_open"}
                hasRegistrations={live}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

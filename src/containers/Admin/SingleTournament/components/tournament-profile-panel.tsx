import { JoinCodeDisplay } from "@/components/join-code-display";
import { Panel } from "@/containers/Account/shared/panel";
import { fmtDate, fmtRange } from "@/utils/date";
import type { TournamentDetail } from "./tournament-detail.types";

function Row({
  label,
  value,
}: {
  label: string;
  value: string | null | React.ReactNode | undefined;
}) {
  return (
    <div className="rounded-lg borer border-white/10 bg-white/2.5 p-4 transition-colors hover:border-white/20">
      <dt className="font-sans text-[10px] uppercase tracking-[.16em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-2 text-sm font-medium text-slate-200 font-data">
        {value || "—"}
      </dd>
    </div>
  );
}

interface TournamentProfilePanelProps {
  tournament: TournamentDetail;
  approved: number;
  joinCode: string | null;
}

export function TournamentProfilePanel({
  tournament,
  approved,
  joinCode,
}: TournamentProfilePanelProps) {
  return (
    <Panel>
      <div className="flex flex-col gap-5">
        {/* league information */}
        <div className="flex flex-col">
          <dl className="grid gap-3 grid-cols-2 lg:grid-cols-3">
            <Row label="Name" value={tournament.name} />
            <Row label="Slug" value={tournament.slug} />
            <Row label="Gender category" value={tournament.gender_category} />
            <Row label="Age group" value={tournament.age_group} />
            <Row label="Season" value={tournament.season} />
            {/* <Row label="Home city" value={tournament.region} /> */}
            <Row
              label="Legs"
              value={
                tournament.legs === 2 ? "Home & Away (2 Legs)" : "Single Leg"
              }
            />
            <Row
              label="Structure template"
              value={
                tournament.template === "league" ||
                  tournament.template === "round_robin"
                  ? "League (Round Robin)"
                  : tournament.template === "groups_knockout"
                    ? "Groups then knockout"
                    : "Knockout"
              }
            />
            <Row label="Format" value={tournament.format} />
            <Row
              label="Visibility"
              value={
                tournament.visibility === "private"
                  ? "Private (Join code required)"
                  : "Public"
              }
            />
            <Row
              label="Teams"
              value={`${approved} approved${tournament.max_teams ? ` of ${tournament.max_teams}` : ""}`}
            />
            <Row label="Max Teams" value={tournament.max_teams?.toString()} />
            <Row label="No of Groups" value={tournament.groups?.toString()} />
            <Row
              label="Roster Limit"
              value={tournament.roster_limit?.toString()}
            />
            <Row
              label="Points (win, draw, loss)"
              value={` ${tournament.points_win}, ${tournament.points_draw}, 
                ${tournament.points_loss}`}
            />
            <Row
              label="Dates"
              value={
                tournament.is_one_day
                  ? " (one day)"
                  : tournament.end_date
                    ? fmtRange(tournament.start_date, tournament.end_date)
                    : fmtDate(tournament.start_date)
              }
            />

            {tournament.visibility === "private" && (
              <Row
                label="Tournament Join Code"
                value={
                  joinCode ? (
                    <JoinCodeDisplay code={joinCode} />
                  ) : (
                    <span className="text-zs-muted">Generating...</span>
                  )
                }
              />
            )}
          </dl>
        </div>

        {/* TODO: About Tournament  */}
        {tournament.description && (
          <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-white">
              About the tournament
            </h3>

            <p className="max-w-3xl text-sm leading-6 whitespace-pre-line text-slate-400">
              {tournament.description}
            </p>
          </div>
        )}
      </div>
    </Panel>
  );
}

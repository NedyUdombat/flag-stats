import { CalendarDays, ChevronLeft, MapPin, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/primitives/avatar";
import { getPublicTournament } from "@/features/tournaments/tournament-public.service";

export const metadata = { title: "Tournament" };

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
const dateTimeLabel = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
const titleCase = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default async function PublicTournamentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicTournament(slug);
  if (!data) notFound();
  const { tournament, teams, fixtures, standings, bracket, stages } = data;
  const groupedStandings = stages
    .flatMap((stage) => {
      const rows = standings.filter((row) => row.stageName === stage.name);
      const groups = [...new Set(rows.map((row) => row.groupLabel ?? ""))];
      return groups.map((group) => ({
        stageName: stage.name,
        group,
        rows: rows.filter((row) => (row.groupLabel ?? "") === group),
      }));
    })
    .filter((group) => group.rows.length > 0);
  const rounds = [
    ...new Set(bracket.map((match) => `${match.stageName}|${match.round}`)),
  ];

  return (
    <main className="dark min-h-screen bg-background pb-20 text-white">
      <section className="border-b border-white/10 bg-neutral-black">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <Link
            href={
              tournament.league?.slug
                ? `/leagues/${tournament.league.slug}`
                : "/leagues"
            }
            className="mb-7 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-white/50 hover:text-brand-lime"
          >
            <ChevronLeft className="size-4" />{" "}
            {tournament.league?.name ?? "Leagues"}
          </Link>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-brand-lime">
            <span>{tournament.season}</span>
            <span className="text-white/25">/</span>
            <span>{titleCase(tournament.status)}</span>
            <span className="text-white/25">/</span>
            <span>Public tournament</span>
          </div>
          <h1 className="mt-3 max-w-4xl font-display text-3xl font-black uppercase tracking-wide sm:text-5xl">
            {tournament.name}
          </h1>
          {tournament.description && (
            <p className="mt-4 max-w-3xl text-sm leading-6 text-white/65">
              {tournament.description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/fixtures/calendar.ics?tournament=${encodeURIComponent(tournament.id)}`}
              className="inline-flex min-h-9 items-center gap-2 rounded-md border border-brand-lime/35 bg-brand-lime/10 px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-brand-lime transition hover:bg-brand-lime/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
            >
              <CalendarDays className="size-3.5" /> Add fixtures to calendar
            </Link>
            <a
              href="#fixtures"
              className="inline-flex min-h-9 items-center rounded-md border border-white/15 px-3 text-[10px] font-mono uppercase tracking-wider text-white/65 transition hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
            >
              View fixtures
            </a>
            <a
              href="#standings"
              className="inline-flex min-h-9 items-center rounded-md border border-white/15 px-3 text-[10px] font-mono uppercase tracking-wider text-white/65 transition hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
            >
              Standings
            </a>
            <a
              href="#bracket"
              className="inline-flex min-h-9 items-center rounded-md border border-white/15 px-3 text-[10px] font-mono uppercase tracking-wider text-white/65 transition hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
            >
              Bracket
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/60">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4 text-brand-lime" />
              {dateLabel(tournament.startDate)} –{" "}
              {tournament.endDate ? dateLabel(tournament.endDate) : "Date TBA"}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="size-4 text-brand-lime" />
              {teams.length}
              {tournament.maxTeams ? ` / ${tournament.maxTeams}` : ""} teams
            </span>
            <span className="inline-flex items-center gap-2">
              <Trophy className="size-4 text-brand-lime" />
              {titleCase(tournament.format)} ·{" "}
              {titleCase(tournament.genderCategory)}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6">
        <section id="teams">
          <SectionHeading
            eyebrow="The field"
            title="Participating teams"
            count={teams.length}
          />
          {teams.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {teams.map((team) => (
                <Link
                  key={team.id}
                  href={`/teams/${team.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-neutral-950/70 p-4 transition hover:border-brand-lime/50"
                >
                  <Avatar className="size-11 shrink-0 rounded-lg border border-white/10 bg-white/5">
                    <AvatarImage
                      src={team.logoUrl ?? ""}
                      alt={team.name}
                      className="object-cover"
                    />
                    <AvatarFallback className="font-display text-xs font-bold">
                      {team.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-display text-sm font-bold uppercase">
                    {team.name}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState text="No approved teams have been published for this tournament yet." />
          )}
        </section>

        <section id="fixtures">
          <SectionHeading
            eyebrow="Matchday"
            title="Fixtures & results"
            count={fixtures.length}
          />
          {fixtures.length ? (
            <div className="overflow-hidden rounded-xl border border-white/10">
              {fixtures.map((fixture) => (
                <Link
                  key={fixture.id}
                  href={`/fixtures/${fixture.id}`}
                  className="grid gap-3 border-b border-white/10 bg-neutral-950/60 p-4 last:border-0 hover:bg-white/[0.04] sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase text-white/40">
                      <span>{dateTimeLabel(fixture.scheduledAt)}</span>
                      {fixture.stageName && (
                        <>
                          <span>·</span>
                          <span>{fixture.stageName}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>{titleCase(fixture.status)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-display text-sm font-bold uppercase">
                      <span>{fixture.home?.name ?? "TBD"}</span>
                      <span className="font-mono text-xs text-white/35">
                        {fixture.homeScore !== null
                          ? `${fixture.homeScore} – ${fixture.awayScore}`
                          : "vs"}
                      </span>
                      <span>{fixture.away?.name ?? "TBD"}</span>
                    </div>
                    {fixture.venue && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-white/40">
                        <MapPin className="size-3" />
                        {fixture.venue}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-brand-lime">
                    Game centre ↗
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState text="Fixtures have not been published yet." />
          )}
        </section>

        <section id="standings">
          <SectionHeading
            eyebrow="Competition table"
            title="Standings"
            count={standings.length}
          />
          {groupedStandings.length ? (
            <div className="grid gap-6">
              {groupedStandings.map((group) => (
                <div key={`${group.stageName}-${group.group}`}>
                  <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-brand-lime">
                    {group.stageName}
                    {group.group ? ` · Group ${group.group}` : ""}
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full min-w-[620px] text-left text-xs">
                      <thead className="bg-white/[0.04] font-mono uppercase text-white/45">
                        <tr>
                          {[
                            "#",
                            "Team",
                            "P",
                            "W",
                            "D",
                            "L",
                            "PF",
                            "PA",
                            "DIFF",
                            "PTS",
                          ].map((label) => (
                            <th
                              key={label}
                              className="px-3 py-3 text-right first:text-left"
                            >
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {group.rows.map((row) => (
                          <tr
                            key={row.teamId}
                            className="border-t border-white/10"
                          >
                            <td className="px-3 py-3 font-mono text-white/55">
                              {row.rank}
                              {row.tied ? "=" : ""}
                            </td>
                            <td className="px-3 py-3">
                              <Link
                                href={`/teams/${row.teamSlug}`}
                                className="font-display font-bold uppercase hover:text-brand-lime"
                              >
                                {row.teamName}
                              </Link>
                            </td>
                            {[
                              row.gamesPlayed,
                              row.wins,
                              row.draws,
                              row.losses,
                              row.pointsFor,
                              row.pointsAgainst,
                              row.pointDifferential,
                              row.standingsPoints,
                            ].map((value, index) => (
                              <td
                                key={`${row.teamId}-${index}`}
                                className="px-3 py-3 text-right font-mono tabular-nums"
                              >
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="Standings will appear when the tournament has a configured table stage." />
          )}
          <p className="mt-2 text-[11px] text-white/35">
            Standings use approved results only. An equals sign indicates a tie
            after the configured ranking criteria.
          </p>
        </section>

        <section id="bracket">
          <SectionHeading
            eyebrow="Knockout stage"
            title="Tournament bracket"
            count={bracket.length}
          />
          {rounds.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {rounds.map((key) => {
                const [stageName, round] = key.split("|");
                const matches = bracket.filter(
                  (match) =>
                    match.stageName === stageName &&
                    String(match.round) === round,
                );
                return (
                  <div key={key}>
                    <h3 className="mb-3 font-display text-sm font-bold uppercase text-brand-lime">
                      {stageName} · Round {round}
                    </h3>
                    <div className="grid gap-3">
                      {matches.map((match) => (
                        <Link
                          key={match.fixtureId}
                          href={`/fixtures/${match.fixtureId}`}
                          className="rounded-xl border border-white/10 bg-neutral-950/70 p-4 hover:border-brand-lime/40"
                        >
                          <div className="mb-3 flex justify-between font-mono text-[10px] uppercase text-white/40">
                            <span>Match {match.matchNo}</span>
                            <span>{titleCase(match.status)}</span>
                          </div>
                          <BracketTeam
                            name={match.homeTeamName ?? "TBD"}
                            score={match.homeScore}
                            winner={
                              match.winnerTeamId !== null &&
                              match.winnerTeamId === match.homeTeamId
                            }
                          />
                          <div className="my-2 border-t border-white/10" />
                          <BracketTeam
                            name={match.awayTeamName ?? "TBD"}
                            score={match.awayScore}
                            winner={
                              match.winnerTeamId !== null &&
                              match.winnerTeamId === match.awayTeamId
                            }
                          />
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState text="The knockout bracket will appear when knockout fixtures are published." />
          )}
        </section>
      </div>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
  count,
}: {
  eyebrow: string;
  title: string;
  count: number;
}) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-brand-lime">
          {eyebrow}
        </p>
        <h2 className="mt-1 font-display text-2xl font-black uppercase">
          {title}
        </h2>
      </div>
      <span className="font-mono text-xs text-white/40">{count}</span>
    </div>
  );
}
function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-8 text-center text-sm text-white/45">
      {text}
    </div>
  );
}
function BracketTeam({
  name,
  score,
  winner,
}: {
  name: string;
  score: number | null;
  winner: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 text-sm ${winner ? "font-bold text-brand-lime" : "text-white/75"}`}
    >
      <span className="font-display uppercase">{name}</span>
      <span className="font-mono tabular-nums">{score ?? "—"}</span>
    </div>
  );
}

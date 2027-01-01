import { CalendarDays, ChevronRight, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Tournaments | FlagStats",
  description:
    "Explore public flag football tournaments, participating teams and competition schedules on FlagStats.",
};

function titleCase(value: string | null | undefined) {
  if (!value) return "Not specified";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) return "Date TBA";

  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "Date TBA";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getStatusClass(status: string) {
  switch (status) {
    case "completed":
      return "border-brand-lime/30 bg-brand-lime/10 text-brand-lime";
    case "in_progress":
      return "border-brand-amber/30 bg-brand-amber/10 text-brand-amber";
    case "registration_open":
      return "border-brand-lime/30 bg-brand-lime/10 text-brand-lime";
    case "cancelled":
      return "border-brand-coral/30 bg-brand-coral/10 text-brand-coral";
    default:
      return "border-white/15 bg-white/[0.04] text-white/55";
  }
}

export default async function PublicTournamentsPage() {
  const supabase = await createServerClient();

  const { data: tournaments, error } = await supabase
    .from("tournaments")
    .select(
      `
        id,
        name,
        slug,
        description,
        format,
        gender_category,
        age_group,
        season,
        status,
        start_date,
        end_date,
        max_teams,
        league:leagues (
          id,
          name,
          slug
        )
      `,
    )
    .eq("visibility", "public")
    .neq("status", "draft")
    .is("deleted_at", null)
    .order("start_date", { ascending: false });

  if (error) {
    throw error;
  }

  const tournamentRows = tournaments ?? [];
  const tournamentIds = tournamentRows.map((tournament) => tournament.id);

  const { data: registrations, error: registrationsError } =
    tournamentIds.length > 0
      ? await supabase
          .from("tournament_registrations")
          .select("tournament_id")
          .in("tournament_id", tournamentIds)
          .eq("status", "approved")
      : { data: [], error: null };

  if (registrationsError) {
    throw registrationsError;
  }

  const teamCounts = new Map<string, number>();

  for (const registration of registrations ?? []) {
    teamCounts.set(
      registration.tournament_id,
      (teamCounts.get(registration.tournament_id) ?? 0) + 1,
    );
  }

  return (
    <main className="dark min-h-screen bg-background pb-20 text-white">
      <section className="border-b border-white/10 bg-neutral-black">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand-lime">
            FlagStats competitions
          </p>

          <h1 className="mt-3 font-display text-3xl font-black uppercase tracking-wide sm:text-5xl">
            Tournaments
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
            Explore tournaments, follow participating teams and keep up with
            fixtures, results and standings.
          </p>

          <div className="mt-7 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-white/45">
            <Trophy className="size-4 text-brand-lime" />
            {tournamentRows.length} public{" "}
            {tournamentRows.length === 1 ? "tournament" : "tournaments"}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {tournamentRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-16 text-center">
            <Trophy className="mx-auto size-8 text-white/25" />

            <h2 className="mt-4 font-display text-xl font-bold uppercase">
              No public tournaments yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/45">
              There are no public tournaments available at the moment. Please
              check back later.
            </p>

            <Link
              href="/fixtures"
              className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-md border border-white/15 px-4 font-mono text-[10px] font-bold uppercase tracking-wider text-white/70 transition hover:border-brand-lime/40 hover:text-brand-lime"
            >
              Explore fixtures
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tournamentRows.map((tournament) => {
              const league = Array.isArray(tournament.league)
                ? (tournament.league[0] ?? null)
                : tournament.league;

              const teamCount = teamCounts.get(tournament.id) ?? 0;

              return (
                <Link
                  key={tournament.id}
                  href={`/tournaments/${tournament.slug}`}
                  className="group flex min-h-[250px] flex-col rounded-xl border border-white/10 bg-neutral-950/70 p-5 transition duration-200 hover:border-brand-lime/40 hover:bg-white/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {league && (
                        <p className="mb-2 truncate font-mono text-[10px] uppercase tracking-wider text-white/40">
                          {league.name}
                        </p>
                      )}

                      <h2 className="font-display text-lg font-black uppercase leading-tight tracking-wide text-white transition group-hover:text-brand-lime">
                        {tournament.name}
                      </h2>
                    </div>

                    <span
                      className={`shrink-0 rounded-sm border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-wider ${getStatusClass(tournament.status)}`}
                    >
                      {titleCase(tournament.status)}
                    </span>
                  </div>

                  {tournament.description && (
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-white/45">
                      {tournament.description}
                    </p>
                  )}

                  <div className="mt-5 grid gap-3 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-white/55">
                      <CalendarDays className="size-3.5 shrink-0 text-brand-lime" />
                      <span>
                        {formatDate(tournament.start_date)}
                        {" – "}
                        {formatDate(tournament.end_date)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/45">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5 text-brand-lime" />
                        {teamCount}
                        {tournament.max_teams
                          ? ` / ${tournament.max_teams}`
                          : ""}{" "}
                        teams
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="size-3.5 text-brand-lime" />
                        {titleCase(tournament.format)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {tournament.gender_category && (
                        <span className="rounded-sm border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-white/45">
                          {titleCase(tournament.gender_category)}
                        </span>
                      )}

                      {tournament.age_group && (
                        <span className="rounded-sm border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-white/45">
                          {titleCase(tournament.age_group)}
                        </span>
                      )}

                      {tournament.season && (
                        <span className="rounded-sm border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-white/45">
                          {tournament.season}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-5 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-lime">
                    <span>View tournament</span>
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

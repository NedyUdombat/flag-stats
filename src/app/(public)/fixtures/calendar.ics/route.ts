import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

const escapeIcs = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");

const toIcsDate = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
};

// RFC 5545 recommends folding content lines at 75 octets.
const foldLine = (line: string) => {
  const chunks: string[] = [];
  let chunk = "";
  let bytes = 0;
  for (const character of line) {
    const size = new TextEncoder().encode(character).length;
    if (bytes + size > 73) {
      chunks.push(chunk);
      chunk = ` ${character}`;
      bytes = size + 1;
    } else {
      chunk += character;
      bytes += size;
    }
  }
  chunks.push(chunk);
  return chunks.join("\r\n");
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tournamentId = url.searchParams.get("tournament") ?? undefined;
  const leagueId = url.searchParams.get("league") ?? undefined;
  const teamId = url.searchParams.get("team") ?? undefined;
  const supabase = await createServerClient();

  let query = supabase
    .from("fixtures")
    .select(`
      id, scheduled_at, venue, pitch, status,
      tournament:tournaments!inner(id, name, league_id, visibility, status, deleted_at),
      stage:tournament_stages!fixtures_stage_matches_tournament(name),
      home_team:teams!fixtures_home_team_id_fkey(name),
      away_team:teams!fixtures_away_team_id_fkey(name),
      results(home_score, away_score, verification_status)
    `)
    .eq("tournament.visibility", "public")
    .neq("tournament.status", "draft")
    .is("tournament.deleted_at", null)
    .is("voided_at", null)
    .neq("status", "cancelled")
    .order("scheduled_at", { ascending: true })
    .limit(500);

  if (tournamentId) query = query.eq("tournament.id", tournamentId);
  if (leagueId) query = query.eq("tournament.league_id", leagueId);
  if (teamId)
    query = query.or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`);

  const { data, error } = await query;
  if (error) {
    return new NextResponse("Calendar is temporarily unavailable.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  const now = new Date();
  const stamp = toIcsDate(now) ?? "19700101T000000Z";
  const events = (data ?? []).flatMap((fixture) => {
    const start = toIcsDate(fixture.scheduled_at);
    if (!start) return [];
    const end = toIcsDate(
      new Date(new Date(fixture.scheduled_at).getTime() + 60 * 60 * 1000),
    );
    const tournament = Array.isArray(fixture.tournament)
      ? fixture.tournament[0]
      : fixture.tournament;
    const stage = Array.isArray(fixture.stage)
      ? fixture.stage[0]
      : fixture.stage;
    const home = Array.isArray(fixture.home_team)
      ? fixture.home_team[0]
      : fixture.home_team;
    const away = Array.isArray(fixture.away_team)
      ? fixture.away_team[0]
      : fixture.away_team;
    const results = Array.isArray(fixture.results)
      ? fixture.results
      : fixture.results
        ? [fixture.results]
        : [];
    const approved = results.find(
      (result) => result.verification_status === "approved",
    );
    const summary = `${home?.name ?? "TBD"} vs ${away?.name ?? "TBD"}`;
    const fixtureUrl = new URL(
      `/fixtures/${fixture.id}`,
      url.origin,
    ).toString();
    const description = [
      `Tournament: ${tournament?.name ?? "Tournament"}`,
      stage?.name ? `Stage: ${stage.name}` : null,
      `Status: ${fixture.status.replaceAll("_", " ")}`,
      approved
        ? `Approved score: ${approved.home_score}-${approved.away_score}`
        : null,
      `Fixture details: ${fixtureUrl}`,
    ]
      .filter(Boolean)
      .join("\n");
    return [
      [
        "BEGIN:VEVENT",
        `UID:${fixture.id}@flagstats`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${escapeIcs(summary)}`,
        `DESCRIPTION:${escapeIcs(description)}`,
        fixture.venue
          ? `LOCATION:${escapeIcs([fixture.venue, fixture.pitch].filter(Boolean).join(" - "))}`
          : null,
        `URL:${fixtureUrl}`,
        `STATUS:${fixture.status === "completed" ? "CONFIRMED" : fixture.status === "postponed" ? "TENTATIVE" : "CONFIRMED"}`,
        "END:VEVENT",
      ]
        .filter((line): line is string => Boolean(line))
        .join("\r\n"),
    ];
  });

  const calendarName = tournamentId
    ? "FlagStats Tournament Fixtures"
    : teamId
      ? "FlagStats Team Fixtures"
      : leagueId
        ? "FlagStats League Fixtures"
        : "FlagStats Fixtures";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "PRODID:-//FlagStats//Fixture Calendar//EN",
    `X-WR-CALNAME:${escapeIcs(calendarName)}`,
    ...events,
    "END:VCALENDAR",
  ];
  const body = `${lines.map(foldLine).join("\r\n")}\r\n`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${tournamentId ? "tournament" : "flagstats"}-fixtures.ics"`,
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}

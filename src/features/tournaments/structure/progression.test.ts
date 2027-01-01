import { describe, expect, it } from "vitest";
import { selectGroupQualifiers } from "./progression";
import type { StandingRow } from "./structure.types";

const row = (
  teamId: string,
  groupLabel: string,
  standingsPoints: number,
  pointDifferential: number,
): StandingRow => ({
  teamId,
  teamName: teamId,
  groupLabel,
  gamesPlayed: 3,
  wins: standingsPoints / 3,
  draws: 0,
  losses: 3 - standingsPoints / 3,
  pointsFor: pointDifferential + 10,
  pointsAgainst: 10,
  pointDifferential,
  standingsPoints,
});

const tiebreakers = [
  "point_diff",
  "head_to_head",
  "points_for",
  "points_against",
] as const;

describe("selectGroupQualifiers", () => {
  it("selects the configured number of teams from each group", () => {
    const result = selectGroupQualifiers(
      [
        row("a1", "A", 9, 20),
        row("a2", "A", 6, 8),
        row("a3", "A", 3, -4),
        row("b1", "B", 9, 18),
        row("b2", "B", 6, 7),
        row("b3", "B", 3, -5),
      ],
      [],
      ["A", "B"],
      2,
      tiebreakers,
    );

    expect(result).toEqual({ ok: true, teamIds: ["a1", "b1", "a2", "b2"] });
  });

  it("allows a tie when every tied team is inside the qualifying positions", () => {
    const result = selectGroupQualifiers(
      [
        row("a1", "A", 9, 20),
        row("a2", "A", 9, 20),
        row("a3", "A", 3, -4),
        row("b1", "B", 9, 18),
        row("b2", "B", 6, 7),
        row("b3", "B", 3, -5),
      ],
      [],
      ["A", "B"],
      2,
      tiebreakers,
    );

    expect(result).toEqual({ ok: true, teamIds: ["a1", "b1", "a2", "b2"] });
  });

  it("blocks progression when a tie exists at the qualification boundary", () => {
    const result = selectGroupQualifiers(
      [
        row("a1", "A", 9, 20),
        row("a2", "A", 6, 8),
        row("a3", "A", 6, 8),
        row("b1", "B", 9, 18),
        row("b2", "B", 6, 7),
      ],
      [],
      ["A", "B"],
      2,
      tiebreakers,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("unresolved tie");
  });

  it("rejects a group that does not contain enough ranked teams", () => {
    const result = selectGroupQualifiers(
      [row("a1", "A", 9, 20), row("b1", "B", 9, 18), row("b2", "B", 6, 7)],
      [],
      ["A", "B"],
      2,
      tiebreakers,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("not have enough");
  });
});

import { describe, expect, it } from "vitest";
import type { PairResult, StandingRow } from "../structure/structure.types";
import { rankStandings } from "./rank";

const row = (
  teamId: string,
  values: Partial<StandingRow> = {},
): StandingRow => ({
  teamId,
  teamName: teamId.toUpperCase(),
  groupLabel: null,
  gamesPlayed: 2,
  wins: 1,
  draws: 0,
  losses: 1,
  pointsFor: 20,
  pointsAgainst: 20,
  pointDifferential: 0,
  standingsPoints: 3,
  ...values,
});

const pair = (
  teamId: string,
  opponentId: string,
  tablePoints: number,
): PairResult => ({
  teamId,
  opponentId,
  pointsFor: tablePoints === 3 ? 10 : 0,
  pointsAgainst: tablePoints === 3 ? 0 : 10,
  tablePoints,
});

describe("rankStandings", () => {
  it("ranks standings points before every configured tiebreaker", () => {
    const ranked = rankStandings(
      [
        row("a", { standingsPoints: 6, pointDifferential: -20 }),
        row("b", { standingsPoints: 3, pointDifferential: 20 }),
      ],
      [],
      ["point_diff"],
    );

    expect(ranked.map(({ teamId, rank }) => [teamId, rank])).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
  });

  it("uses configured tiebreaker order and fewer points against is better", () => {
    const ranked = rankStandings(
      [
        row("a", { pointsAgainst: 18, pointDifferential: 2 }),
        row("b", { pointsAgainst: 12, pointDifferential: 2 }),
      ],
      [],
      ["points_against"],
    );

    expect(ranked[0]).toMatchObject({ teamId: "b", rank: 1, tied: false });
  });

  it("uses head-to-head only among teams level on prior criteria", () => {
    const ranked = rankStandings(
      [
        row("a", { pointDifferential: 5 }),
        row("b", { pointDifferential: 5 }),
        row("c", { pointDifferential: -10 }),
      ],
      [pair("a", "b", 0), pair("b", "a", 3)],
      ["point_diff", "head_to_head"],
    );

    expect(ranked.map(({ teamId, rank }) => [teamId, rank])).toEqual([
      ["b", 1],
      ["a", 2],
      ["c", 3],
    ]);
  });

  it("shares positions and marks teams tied after all criteria", () => {
    const ranked = rankStandings(
      [row("a"), row("b"), row("c", { standingsPoints: 0 })],
      [],
      ["point_diff"],
    );

    expect(
      ranked
        .filter(({ tied }) => tied)
        .map(({ teamId, rank }) => [teamId, rank]),
    ).toEqual([
      ["a", 1],
      ["b", 1],
    ]);
    expect(ranked.find(({ teamId }) => teamId === "c")?.rank).toBe(3);
  });

  it("does not apply head-to-head results against teams in another group", () => {
    const ranked = rankStandings(
      [
        row("a1", { groupLabel: "A" }),
        row("a2", { groupLabel: "A" }),
        row("b1", { groupLabel: "B" }),
      ],
      [pair("a1", "b1", 3), pair("b1", "a1", 0)],
      ["head_to_head"],
    );

    expect(
      ranked
        .filter(({ groupLabel }) => groupLabel === "A")
        .every(({ tied, rank }) => tied && rank === 1),
    ).toBe(true);
  });

  it("ranks each group independently and starts each group at first place", () => {
    const ranked = rankStandings(
      [
        row("b2", { groupLabel: "B", standingsPoints: 3 }),
        row("a2", { groupLabel: "A", standingsPoints: 3 }),
        row("b1", { groupLabel: "B", standingsPoints: 6 }),
        row("a1", { groupLabel: "A", standingsPoints: 6 }),
      ],
      [],
      [],
    );

    expect(
      ranked.map(({ teamId, groupLabel, rank }) => [teamId, groupLabel, rank]),
    ).toEqual([
      ["a1", "A", 1],
      ["a2", "A", 2],
      ["b1", "B", 1],
      ["b2", "B", 2],
    ]);
  });
});

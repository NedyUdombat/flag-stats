import { rankStandings } from "../standings/rank";
import type { Tiebreaker } from "./structure.constants";
import type { PairResult, StandingRow } from "./structure.types";

export type QualificationResult =
  | { ok: true; teamIds: string[] }
  | { ok: false; message: string };

export function selectGroupQualifiers(
  rows: StandingRow[],
  pairs: PairResult[],
  groupLabels: string[],
  advancePerGroup: number,
  tiebreakers: readonly Tiebreaker[],
): QualificationResult {
  if (!Number.isInteger(advancePerGroup) || advancePerGroup < 1) {
    return {
      ok: false,
      message: "The number of qualifying teams per group is invalid.",
    };
  }
  if (groupLabels.length < 2) {
    return {
      ok: false,
      message: "Assign teams to at least two groups before progressing.",
    };
  }

  const ranked = rankStandings(rows, pairs, tiebreakers);
  const orderedGroups = [...groupLabels].sort();
  const qualifiersByPlace: string[][] = Array.from(
    { length: advancePerGroup },
    () => [],
  );

  for (const group of orderedGroups) {
    const groupRows = ranked
      .filter((row) => row.groupLabel === group)
      .sort((a, b) => a.rank - b.rank);

    if (groupRows.length < advancePerGroup) {
      return {
        ok: false,
        message: `Group ${group} does not have enough ranked teams.`,
      };
    }

    const boundary = groupRows[advancePerGroup - 1];
    const next = groupRows[advancePerGroup];
    if (boundary.tied || next?.rank === boundary.rank) {
      return {
        ok: false,
        message: `Group ${group} has an unresolved tie at the qualification boundary. Resolve the tie before advancing.`,
      };
    }

    groupRows.slice(0, advancePerGroup).forEach((row, index) => {
      qualifiersByPlace[index].push(row.teamId);
    });
  }

  return { ok: true, teamIds: qualifiersByPlace.flat() };
}

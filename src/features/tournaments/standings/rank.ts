import type { Tiebreaker } from "../structure/structure.constants";
import type {
  PairResult,
  Ranked,
  StandingRow,
} from "../structure/structure.types";

/**
 * Ranks each stage/group independently. Standings points are always the first
 * criterion, followed by the configured tiebreakers in their saved order.
 * Head-to-head is recalculated among only the teams still level at that step.
 * Teams level after every criterion share a rank and are marked as tied.
 */
export function rankStandings<T extends StandingRow>(
  rows: T[],
  pairs: PairResult[],
  tiebreakers: readonly Tiebreaker[],
): Ranked<T>[] {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const groupKey = row.groupLabel ?? "";
    const groupRows = groups.get(groupKey) ?? [];
    groupRows.push(row);
    groups.set(groupKey, groupRows);
  }

  const rankedRows: Ranked<T>[] = [];
  const orderedGroups = [...groups.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  );

  for (const [, members] of orderedGroups) {
    const keys = new Map<string, number[]>(
      members.map((member) => [member.teamId, [member.standingsPoints]]),
    );

    for (const tiebreaker of tiebreakers) {
      // Every team at this step must be evaluated against the same snapshot.
      const snapshot = new Map(keys);
      for (const member of members) {
        const previousKeys = snapshot.get(member.teamId) ?? [];
        keys.set(member.teamId, [
          ...previousKeys,
          tiebreakerValue(tiebreaker, member, members, snapshot, pairs),
        ]);
      }
    }

    const signature = (member: T) => (keys.get(member.teamId) ?? []).join("|");
    const compare = (left: T, right: T) => {
      const leftKeys = keys.get(left.teamId) ?? [];
      const rightKeys = keys.get(right.teamId) ?? [];
      for (let index = 0; index < leftKeys.length; index += 1) {
        const difference = (rightKeys[index] ?? 0) - (leftKeys[index] ?? 0);
        if (difference !== 0) return difference;
      }
      return 0;
    };

    const sorted = [...members].sort(
      (left, right) =>
        compare(left, right) || left.teamName.localeCompare(right.teamName),
    );

    for (const member of sorted) {
      const rank =
        1 + members.filter((other) => compare(other, member) < 0).length;
      rankedRows.push({
        ...member,
        rank,
        tied: members.some(
          (other) =>
            other.teamId !== member.teamId &&
            signature(other) === signature(member),
        ),
      });
    }
  }

  return rankedRows;
}

function tiebreakerValue<T extends StandingRow>(
  tiebreaker: Tiebreaker,
  member: T,
  members: T[],
  snapshot: Map<string, number[]>,
  pairs: PairResult[],
): number {
  switch (tiebreaker) {
    case "point_diff":
      return member.pointDifferential;
    case "points_for":
      return member.pointsFor;
    case "points_against":
      return -member.pointsAgainst;
    case "head_to_head": {
      const memberSignature = (snapshot.get(member.teamId) ?? []).join("|");
      const levelTeamIds = new Set(
        members
          .filter(
            (other) =>
              other.teamId !== member.teamId &&
              (snapshot.get(other.teamId) ?? []).join("|") === memberSignature,
          )
          .map((other) => other.teamId),
      );
      return pairs
        .filter(
          (pair) =>
            pair.teamId === member.teamId && levelTeamIds.has(pair.opponentId),
        )
        .reduce((total, pair) => total + pair.tablePoints, 0);
    }
  }
}

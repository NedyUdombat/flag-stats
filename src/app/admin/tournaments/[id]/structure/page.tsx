import { notFound, redirect } from "next/navigation";
import { StructureManagementContainer } from "@/containers/Admin/Tournaments/structure-management";
import {
  getTournament,
  getTournamentJoinCode,
  getTournamentStructureData,
} from "@/features/tournaments/tournament.service";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function TournamentStructurePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/admin/tournaments/${id}/structure`);
  await requireWorkspace(user, "tournament", id);
  const tournament = await getTournament(id);
  if (!tournament) notFound();
  const [structure, joinCode] = await Promise.all([
    getTournamentStructureData(id),
    getTournamentJoinCode(id),
  ]);
  return (
    <StructureManagementContainer
      tournament={tournament}
      stages={structure.stages}
      approvedTeams={structure.approvedTeams}
      assignments={structure.assignments}
      standings={structure.standings}
      fixtureSummary={structure.fixtureSummary}
      fixtures={structure.fixtures}
      initialJoinCode={joinCode}
    />
  );
}

import { notFound, redirect } from "next/navigation";
import { SingleTournamentDetailContainer } from "@/containers/Admin/SingleTournament";
import type { TournamentDetailSearchParams } from "@/containers/Admin/SingleTournament/components/tournament-detail.types";
import { TournamentEditView } from "@/containers/Admin/SingleTournament/components/tournament-edit-view";
import {
  getTournament,
  listTournamentOptions,
} from "@/features/tournaments/tournament.service";
import { getCurrentUser } from "@/features/users/user.service";
import { canManageTournament } from "@/lib/permissions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function renderTournamentWorkspacePage(
  id: string,
  sp: TournamentDetailSearchParams = {},
) {
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/admin/tournaments/${id}`);
  const tournament = await getTournament(id);
  if (!tournament || !canManageTournament(user, tournament.league_id))
    notFound();
  const deleted = tournament.deleted_at !== null;
  if (sp.mode === "edit" && !deleted) {
    const options = await listTournamentOptions();
    return (
      <TournamentEditView
        tournament={tournament}
        user={user}
        options={options}
      />
    );
  }
  return (
    <SingleTournamentDetailContainer
      tournament={tournament}
      user={user}
      searchParams={sp}
      deleted={deleted}
    />
  );
}

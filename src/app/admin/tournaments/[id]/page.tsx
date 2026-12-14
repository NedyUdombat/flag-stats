import { notFound, redirect } from "next/navigation";
import { SingleTournamentDetailContainer } from "@/containers/Admin/SingleTournament";
import { TournamentEditView } from "@/containers/Admin/SingleTournament/components/tournament-edit-view";
import {
  getTournament,
  listTournamentOptions,
} from "@/features/tournaments/tournament.service";
import { getCurrentUser } from "@/features/users/user.service";
import { canManageTournament } from "@/lib/permissions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    mode?: string;
    created?: string;
    saved?: string;
  }>;
};

export default async function AdminTournamentDetailPage({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/admin/tournaments/${id}`);

  const tournament = await getTournament(id);
  if (!tournament || !canManageTournament(user, tournament.league_id)) {
    notFound();
  }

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

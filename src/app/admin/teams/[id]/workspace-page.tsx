import { notFound, redirect } from "next/navigation";
import { SingleTeamDetailContainer } from "@/containers/Admin/SingleTeam";
import type { TeamDetailSearchParams } from "@/containers/Admin/SingleTeam/components/team-detail.types";
import { TeamEditView } from "@/containers/Admin/SingleTeam/components/team-edit-view";
import { getTeam } from "@/features/teams/team.service";
import { getCurrentUser } from "@/features/users/user.service";
import { canManageTeam } from "@/lib/permissions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type PageSearchParams = TeamDetailSearchParams & { mode?: string };

export async function renderTeamWorkspacePage(
  id: string,
  sp: PageSearchParams = {},
) {
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/admin/teams/${id}`);
  if (!canManageTeam(user, id)) notFound();
  const team = await getTeam(id);
  if (!team) notFound();
  const deleted = team.deleted_at !== null;
  if (sp.mode === "edit" && !deleted) return <TeamEditView team={team} />;
  return (
    <SingleTeamDetailContainer
      team={team}
      teamId={id}
      user={user}
      searchParams={sp}
      deleted={deleted}
    />
  );
}

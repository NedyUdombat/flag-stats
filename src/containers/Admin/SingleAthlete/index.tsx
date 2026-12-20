import { UnclaimedDangerZone } from "@/containers/Admin/Athletes/danger-zone/danger-zone";
import { InvitePanel } from "@/containers/Admin/Athletes/invite-panel/invite-panel";
import { WorkspaceOverview } from "@/containers/Admin/Workspace/workspace-overview";
import type { AthleteInvitation } from "@/features/invitations/invitation.types";
import type { AthleteRosterRow } from "@/features/rosters/roster.types";
import {
  getWorkspaceDashboard,
  requireWorkspace,
} from "@/features/workspaces/workspace.service";
import { canManageUnclaimedAthlete } from "@/lib/permissions";
import type { AthleteRow, AthleteTeamMembership } from "@/types/athletes/types";
import type { CurrentUser } from "@/types/users/types";
import { isAthleteTab } from "./components/athlete-detail.constants";
import { AthleteDetailBanners } from "./components/athlete-detail-banners";
import { AthleteDetailHeader } from "./components/athlete-detail-header";
import { AthleteEditView } from "./components/athlete-edit-view";
import { AthleteProfilePanel } from "./components/athlete-profile-panel";
import { AthleteTeamPanel } from "./components/athlete-team-panel";
import { AthleteTournamentRosters } from "./components/athlete-tournament-rosters";

function _Row({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="border border-zs-line px-3 py-2.5">
      <dt className="font-data text-[11px] text-zs-muted uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm text-zs-ink">{value || "—"}</dd>
    </div>
  );
}

interface SingleAthleteDetailContainerProps {
  athlete: AthleteRow;
  athleteId: string;
  user: CurrentUser;
  rosters: AthleteRosterRow[];
  searchParams: {
    created?: string;
    sent?: string;
    saved?: string;
    claimed?: string;
    added?: string;
    tab?: string;
  };
  contact: {
    contact_phone: string | null;
    contact_email: string | null;
  } | null;
  teamMemberships: AthleteTeamMembership[];
  invitation: AthleteInvitation | null;
}

export async function SingleAthleteDetailContainer({
  searchParams,
  rosters,
  athlete,
  user,
  athleteId,
  contact,
  teamMemberships,
  invitation,
}: SingleAthleteDetailContainerProps) {
  const claimed = !!athlete.profile_user_id;
  const canManage = canManageUnclaimedAthlete(user, {
    profileUserId: athlete.profile_user_id,
    createdBy: athlete.created_by,
  });
  const activeTab = isAthleteTab(searchParams.tab)
    ? searchParams.tab
    : "profile";

  const workspace =
    activeTab === "overview"
      ? await requireWorkspace(user, "athlete", athleteId)
      : null;
  const dashboard = workspace
    ? await getWorkspaceDashboard(user, workspace)
    : null;

  return (
    <div className="space-y-6">
      <AthleteDetailHeader
        athlete={athlete}
        claimed={claimed}
        deleted={athlete.deleted_at !== null}
        canManage={canManage}
      />
      <AthleteDetailBanners searchParams={searchParams} />

      {activeTab === "profile" && (
        <AthleteProfilePanel athlete={athlete} contact={contact} />
      )}
      {activeTab === "overview" && workspace && dashboard && (
        <WorkspaceOverview workspace={workspace} data={dashboard} />
      )}

      {activeTab === "invitations" && !claimed && canManage && (
        <InvitePanel athleteId={athleteId} invitation={invitation} />
      )}
      {activeTab === "teams" && (
        <AthleteTeamPanel teamMemberships={teamMemberships} />
      )}

      {activeTab === "tournaments" && (
        <AthleteTournamentRosters rosters={rosters} />
      )}
      {activeTab === "settings" && (
        <div className="space-y-6">
          {!claimed && canManage && (
            <AthleteEditView athleteId={athleteId} athlete={athlete} />
          )}
          {!claimed && canManage && (
            <UnclaimedDangerZone athleteId={athleteId} />
          )}
        </div>
      )}
    </div>
  );
}

import { WorkspaceOverview } from "@/containers/Admin/Workspace/workspace-overview";
import { listLeagueAdmins } from "@/features/leagues/league.service";
import type { LeagueAdminRow } from "@/features/leagues/league.types";
import {
  getWorkspaceDashboard,
  requireWorkspace,
} from "@/features/workspaces/workspace.service";
import type { CurrentUser } from "@/types/users/types";
import { LeagueAdminsPanel } from "../Leagues/admins-panel";
import { isLeagueTab } from "./components/league-detail.constants";
import type {
  LeagueDetail,
  LeagueDetailSearchParams,
} from "./components/league-detail.types";
import { LeagueDetailBanners } from "./components/league-detail-banners";
import { LeagueDetailHeader } from "./components/league-detail-header";
import { LeagueEditView } from "./components/league-edit-view";
import { LeagueProfilePanel } from "./components/league-profile-panel";
import { LeagueSettingsTab } from "./components/league-settings-tab";
import { LeagueTournamentTab } from "./components/league-tournament-tab";

interface SingleLeagueDetailContainerProps {
  league: LeagueDetail;
  leagueId: string;
  user: CurrentUser;
  searchParams: LeagueDetailSearchParams;
  claimed: boolean;
  deleted: boolean;
}

export async function SingleLeagueDetailContainer({
  league,
  leagueId,
  user,
  searchParams,
  claimed,
  deleted,
}: SingleLeagueDetailContainerProps) {
  const activeTab = isLeagueTab(searchParams.tab)
    ? searchParams.tab
    : "profile";

  let admins: LeagueAdminRow[] = (await listLeagueAdmins(leagueId)) ?? [];

  if (activeTab === "admins") {
    admins = await listLeagueAdmins(leagueId);
  }

  const workspace =
    activeTab === "overview"
      ? await requireWorkspace(user, "league", leagueId)
      : null;
  const dashboard = workspace
    ? await getWorkspaceDashboard(user, workspace)
    : null;
  const orphaned = claimed && !deleted && admins.length === 0;
  return (
    <div className="space-y-6">
      <LeagueDetailHeader
        league={league}
        leagueId={leagueId}
        claimed={claimed}
        deleted={deleted}
        orphaned={orphaned}
      />
      <LeagueDetailBanners searchParams={searchParams} orphaned={orphaned} />

      {activeTab === "profile" && <LeagueProfilePanel league={league} />}
      {activeTab === "overview" && workspace && dashboard && (
        <WorkspaceOverview workspace={workspace} data={dashboard} />
      )}

      {activeTab === "tournaments" && (
        <LeagueTournamentTab
          leagueId={leagueId}
          claimed={claimed}
          deleted={deleted}
        />
      )}

      {activeTab === "admins" && (
        <LeagueAdminsPanel
          leagueId={leagueId}
          claimed={claimed}
          currentUserId={user.id}
          canInvite={!deleted}
          admins={admins}
        />
      )}

      {activeTab === "settings" && (
        <>
          {!deleted && <LeagueEditView league={league} />}
          <LeagueSettingsTab
            league={league}
            deleted={deleted}
            claimed={claimed}
            user={user}
          />
        </>
      )}
    </div>
  );
}

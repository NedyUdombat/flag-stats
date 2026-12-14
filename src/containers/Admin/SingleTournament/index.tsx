import type { TabId } from "@/app/admin/tournaments/[id]/page";
import { listLeagueAdmins } from "@/features/leagues/league.service";
import type { LeagueAdminRow } from "@/features/leagues/league.types";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import type { CurrentUser } from "@/types/users/types";
import { LeagueAdminsPanel } from "../Leagues/admins-panel";
import { LeagueTournamentTab } from "./components/league-tournament-tab";
import { isTournamentTab } from "./components/tournament-detail.constants";
import type {
  TournamentDetail,
  TournamentDetailSearchParams,
} from "./components/tournament-detail.types";
import { TournamentDetailBanners } from "./components/tournament-detail-banners";
import { TournamentDetailHeader } from "./components/tournament-detail-header";
import { TournamentDetailTabs } from "./components/tournament-detail-tabs";
import { TournamentProfilePanel } from "./components/tournament-profile-panel";
import {
  LeagueSettingsTab,
  TournamentSettingsTab,
} from "./components/tournament-settings-tab";

interface SingleTournamentDetailContainerProps {
  tournament: TournamentDetail;
  user: CurrentUser;
  searchParams: TournamentDetailSearchParams;
  deleted: boolean;
  live: boolean;
  status: TournamentStatus;
  pending: number;
}

export async function SingleTournamentDetailContainer({
  tournament,
  user,
  searchParams,
  deleted,
  live,
  status,
  pending,
}: SingleTournamentDetailContainerProps) {
  const tournamentId = tournament.id;
  const activeTab = isTournamentTab(searchParams.tab)
    ? searchParams.tab
    : "overview";

  // let admins: LeagueAdminRow[] = (await listLeagueAdmins(tournamentId)) ?? [];

  // if (activeTab === "admins") {
  //   admins = await listLeagueAdmins(tournamentId);
  // }

  return (
    <div className="space-y-6">
      <TournamentDetailHeader
        tournament={tournament}
        deleted={deleted}
        status={status}
        live={live}
      />
      <TournamentDetailBanners
        searchParams={searchParams}
        tab={activeTab}
        status={status}
        pending={pending}
      />

      <TournamentDetailTabs tournamentId={tournamentId} activeTab={activeTab} />

      {activeTab === "overview" && (
        <TournamentProfilePanel
          tournament={tournament}
          approved={0}
          joinCode={null}
        />
      )}
      {/*  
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

      */}
      {activeTab === "settings" && (
        <TournamentSettingsTab
          tournament={tournament}
          deleted={deleted}
          user={user}
        />
      )}
    </div>
  );
}

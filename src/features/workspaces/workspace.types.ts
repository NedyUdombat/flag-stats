export type WorkspaceType =
  | "team"
  | "league"
  | "organization"
  | "athlete"
  | "tournament";

export type Workspace = {
  id: string;
  type: WorkspaceType;
  name: string;
  imageUrl: string | null;
  href: string;
  inherited?: boolean;
  publicHref?: string;
  location: string | null;
  tournamentMeta?: {
    format: string;
    gender_category: string;
    age_group: string;
    status: string;
  } | null;
  athleteMeta?: {
    primary_position: string | null;
  } | null;
};

export type WorkspaceFixture = {
  id: string;
  tournamentId: string;
  tournamentName: string;
  leagueName: string;
  scheduledAt: string;
  fixtureStatus: string;
  venue: string | null;
  pitch: string | null;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  resultStatus: string | null;
  hasOpenDispute: boolean;
};

export type WorkspaceActivity = {
  id: string;
  action: string;
  actorName: string | null;
  createdAt: string;
  entityType: string;
  entityId: string;
};

export type WorkspaceDashboardData = {
  workspace: Workspace;
  metrics: { label: string; value: number | string }[];
  activeTournaments: {
    id: string;
    name: string;
    startDate: string;
    status: string;
    leagueName?: string;
  }[];
  upcomingFixtures: WorkspaceFixture[];
  recentResults: WorkspaceFixture[];
  pendingReviews: WorkspaceFixture[];
  athleteCareer?: {
    gamesPlayed: number;
    touchdowns: number;
    receptions: number;
    passingTouchdowns: number;
    interceptions: number;
    flagsPulled: number;
  };
  teams?: {
    id: string;
    name: string;
    logoUrl: string | null;
    status: string;
  }[];
  recentActivity: WorkspaceActivity[];
  tournamentSummary?: {
    stages: number;
    rosterEntries: number;
    pendingRegistrations: number;
    approvedRegistrations: number;
  };
};

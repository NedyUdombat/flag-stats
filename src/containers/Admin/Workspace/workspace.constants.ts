import {
  CalendarDays,
  CalendarDaysIcon,
  LandmarkIcon,
  ShieldCheck,
  TrophyIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import type { WorkspaceType } from "@/features/workspaces/workspace.types";

export type HomeTab =
  | "athletes"
  | "teams"
  | "leagues"
  | "organizations"
  | "tournaments"
  | "platform";

export const groups: {
  type: WorkspaceType;
  tab: Exclude<HomeTab, "platform">;
  title: string;
  singular: string;
  Icon: typeof UsersIcon;
}[] = [
  {
    type: "athlete",
    tab: "athletes",
    title: "My athlete profiles",
    singular: "athlete profile",
    Icon: UserRoundIcon,
  },
  {
    type: "team",
    tab: "teams",
    title: "My teams",
    singular: "team",
    Icon: UsersIcon,
  },
  {
    type: "league",
    tab: "leagues",
    title: "My leagues",
    singular: "league",
    Icon: TrophyIcon,
  },
  {
    type: "organization",
    tab: "organizations",
    title: "My organisations",
    singular: "organisation",
    Icon: LandmarkIcon,
  },
  {
    type: "tournament",
    tab: "tournaments",
    title: "My tournaments",
    singular: "tournament",
    Icon: CalendarDaysIcon,
  },
];

export const tabs: { id: Exclude<HomeTab, "platform">; label: string }[] = [
  { id: "athletes", label: "Athletes" },
  { id: "teams", label: "Teams" },
  { id: "leagues", label: "Leagues" },
  { id: "organizations", label: "Organisations" },
  { id: "tournaments", label: "Tournaments" },
];

export const platformTools = [
  {
    href: "/admin/fixtures",
    label: "Fixtures & results",
    description: "Platform-wide match operations",
    Icon: CalendarDays,
  },
  {
    href: "/admin/verifications",
    label: "Verification",
    description: "Review and verification queues",
    Icon: ShieldCheck,
  },
];

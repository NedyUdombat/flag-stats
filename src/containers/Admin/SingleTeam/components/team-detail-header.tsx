import { ArrowLeftIcon, ExternalLinkIcon, MapPinIcon } from "lucide-react";
import Link from "next/link";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/primitives/avatar";
import { TeamStatusBadges } from "@/containers/Admin/Teams/components/team-badges";
import { TeamLogo } from "@/containers/Admin/Teams/components/team-logo";
import { initials } from "@/lib/display";
import { getTeamTint } from "@/lib/tints";
import { cn } from "@/utils/cn";
import type { TeamDetail } from "./team-detail.types";

type Props = {
  team: TeamDetail;
  claimed: boolean;
  deleted: boolean;
  orphaned: boolean;
};

export function TeamDetailHeader({ team, claimed, deleted, orphaned }: Props) {
  const location = [team.home_city, team.country].filter(Boolean).join(", ");

  const fallbackTint = getTeamTint(team.id || team.name || "default");
  return (
    <header className="space-y-4 sm:space-y-6">
      <div className="relative flex min-w-0 items-center gap-3 sm:items-center sm:gap-5">
        {/* Team logo */}
        <div>
          <Avatar className="size-24 shrink-0 overflow-hidden rounded-md border border-white/10 shadow-inner">
            <AvatarImage
              src={team.logo_url ?? ""}
              alt={`${team.name ?? "User"}'s avatar`}
              className="size-24 shrink-0 overflow-hidden rounded-md bg-black/40 object-cover"
            />
            <AvatarFallback
              className={cn(
                "grid size-24 place-items-center rounded-md font-sans text-3xl tracking-widest font-bold shadow-inner",
                fallbackTint,
              )}
            >
              {initials(team.name)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Team information */}
        <div className="min-w-0 flex-1 space-y-2 sm:space-y-2">
          <div className="flex min-w-0 items-start justify-between">
            <h1 className="min-w-0 wrap-break-word font-sans text-2xl font-bold uppercase leading-tight tracking-wide text-zs-ink sm:text-3xl lg:text-4xl">
              {team.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center">
            <TeamStatusBadges
              claimed={claimed}
              deleted={deleted}
              orphaned={orphaned}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 font-data text-[11px] text-zs-muted sm:gap-x-4 sm:text-xs">
            {location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="size-3.5 shrink-0 text-accent-gold/70" />
                {location}
              </span>
            )}

            {claimed && !deleted && (
              <Link
                href={`/teams/${team.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-accent-gold/80 transition-colors hover:text-accent-gold"
              >
                View public page
                <ExternalLinkIcon className="size-3" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

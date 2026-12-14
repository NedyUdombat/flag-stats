import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/primitives/avatar";
import { Panel } from "@/containers/Account/shared/panel";
import { initials } from "@/lib/display";
import { getTeamTint } from "@/lib/tints";
import type { AthleteTeamMembership } from "@/types/athletes/types";
import { cn } from "@/utils/cn";
import { fmtDate } from "@/utils/date";

interface AthleteTeamPanelProps {
  teamMemberships: AthleteTeamMembership[];
}

export function AthleteTeamPanel({ teamMemberships }: AthleteTeamPanelProps) {
  return (
    <Panel
      title="Teams"
      description="Jersey numbers and positions per tournament will show here once rosters exist."
    >
      {teamMemberships.length === 0 ? (
        <p className="text-sm text-zs-muted">Not on any team yet.</p>
      ) : (
        <ul className="space-y-2">
          {teamMemberships.map((m) => {
            const fallbackTint = getTeamTint(m.teamName || "default");
            return (
              <li
                key={m.teamId}
                className={`
                flex min-w-0 items-center justify-between gap-3
                rounded-md bg-white/1.5
                p-2 sm:px-3 sm:py-3
              `}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10 rounded-sm">
                    <AvatarImage
                      src={""}
                      alt={`${m.teamName ?? "User"}'s avatar`}
                      className="size-full object-cover rounded-sm"
                    />
                    <AvatarFallback
                      className={cn(
                        "grid size-10 place-items-center rounded-sm font-sans text-xs font-bold",
                        fallbackTint,
                      )}
                    >
                      {initials(m.teamName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zs-ink">
                      {m.teamName}
                    </p>

                    <p className="mt-1 truncate font-data text-[10px] text-zs-muted sm:text-xs">
                      <span className="font-data text-xs text-zs-muted">
                        {m.status === "active"
                          ? `Member since ${fmtDate(m.joinedAt)}`
                          : `Left ${m.leftAt ? fmtDate(m.leftAt) : ""}`}
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

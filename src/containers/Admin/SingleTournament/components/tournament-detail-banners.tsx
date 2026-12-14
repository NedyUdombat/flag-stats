import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import { cn } from "@/utils/cn";
import type { TournamentTabId } from "./tournament-detail.constants";
import type { TournamentDetailSearchParams } from "./tournament-detail.types";

function Banner({
  tone,
  children,
}: {
  tone: "ok" | "warn";
  children: ReactNode;
}) {
  const Icon = tone === "ok" ? CircleCheckIcon : TriangleAlertIcon;

  return (
    <p
      role={tone === "ok" ? "status" : "alert"}
      className={cn(
        "flex items-start gap-3 px-4 py-3 text-sm rounded-md",
        "font-data leading-relaxed",
        tone === "ok"
          ? "bg-green-800/90 text-zs-ink"
          : "bg-accent-gold/10 text-zs-ink",
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "ok" ? "text-green-300" : "text-accent-gold",
        )}
        aria-hidden
      />

      <span>{children}</span>
    </p>
  );
}

type Props = {
  searchParams: TournamentDetailSearchParams;
  status: TournamentStatus;
  tab: TournamentTabId;
  pending: number;
};

export function TournamentDetailBanners({
  searchParams,
  status,
  pending,
  tab,
}: Props) {
  return (
    <div className="space-y-2">
      {searchParams.saved === "1" && <Banner tone="ok">Changes saved.</Banner>}
      {searchParams.created === "1" && (
        <Banner tone="ok">
          Tournament created as a draft. Open registration when you&apos;re
          ready.
        </Banner>
      )}
      {pending > 0 &&
        status === "registration_open" &&
        tab !== "registrations" && (
          <Banner tone="warn">
            {pending} team request{pending !== 1 ? "" : "s"} waiting for review.
          </Banner>
        )}
    </div>
  );
}

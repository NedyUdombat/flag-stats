import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/utils/cn";
import { FeaturedAthleteCard } from "./featured-athlete-card";

export interface FeaturedAthlete {
  id: string;
  slug: string;
  passportId: string;
  name: string;
  teamName: string;
  avatarUrl: string | null;
  caps: number;
  touchdowns: number;
  isVerified?: boolean;
}

interface FeaturedAthletesProps {
  athletes: FeaturedAthlete[];
  className?: string;
}

export function FeaturedAthletes({
  athletes,
  className,
}: FeaturedAthletesProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-neutral-covert p-3 sm:p-5 shadow-2xl w-full max-w-full overflow-hidden",
        className,
      )}
    >
      {/* Responsive Header */}
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
          Featured Athletes
        </h2>
        <Link
          href="/athletes"
          className="group inline-flex items-center gap-1 font-data text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-accent-gold hover:underline shrink-0"
        >
          <span>REGISTRY</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="divide-y divide-white/5 w-full">
        {athletes.map((athlete) => (
          <FeaturedAthleteCard key={athlete.id} athlete={athlete} />
        ))}
      </div>
    </div>
  );
}

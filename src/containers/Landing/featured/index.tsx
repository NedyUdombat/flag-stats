import { type FeaturedAthlete, FeaturedAthletes } from "./featured-athletes";
import {
  FeaturedStandings,
  type LeagueStandingsGroup,
} from "./featured-standings";
import { type LeagueResultsGroup, RecentResults } from "./recent-result";

type Props = {
  standings: LeagueStandingsGroup[] | null;
  recentResults: LeagueResultsGroup[] | null;
  athletes: FeaturedAthlete[];
};

export function FeaturedContainer({
  standings,
  recentResults,
  athletes,
}: Props) {
  return (
    <section
      id="featured"
      className="bg-neutral-black grid lg:grid-cols-[1.2fr_.8fr] gap-8 py-8 px-4 md:py-16 md:px-12 lg:px-24 xl:px-40 overflow-hidden w-full"
    >
      <div className="flex flex-col gap-8 min-w-0">
        <FeaturedStandings group={standings} />
        <RecentResults group={recentResults} />
      </div>
      <div className="min-w-0 w-full">
        <FeaturedAthletes athletes={athletes} />
      </div>
    </section>
  );
}

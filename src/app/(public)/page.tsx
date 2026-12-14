import { Credentials } from "@/containers/Landing/credentials";
import { CtaBanner } from "@/containers/Landing/cta";
import { FeaturedContainer } from "@/containers/Landing/featured";
import { Hero } from "@/containers/Landing/hero";
import { Metrics } from "@/containers/Landing/metrics";
import { Mission } from "@/containers/Landing/mission";
import { OnboardingProtocol } from "@/containers/Landing/onboarding-protocol";
import { FeatureShowcase } from "@/containers/Landing/showcase";
import {
  getLandingFeaturedData,
  getLandingMetrics,
} from "@/features/landing-page/landing-data.service";

export default async function HomePage() {
  const [featured, metrics] = await Promise.all([
    getLandingFeaturedData(),
    getLandingMetrics(),
  ]);

  console.log({ featured });
  return (
    <div>
      <Hero />
      <FeaturedContainer
        standings={featured.standings}
        recentResults={featured.recentResults}
        athletes={featured.featuredAthletes}
      />
      <FeatureShowcase />
      <Metrics metrics={metrics} />
      <OnboardingProtocol />
      <Credentials />
      <Mission />
      <CtaBanner />
    </div>
  );
}

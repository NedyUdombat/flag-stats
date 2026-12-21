import { notFound } from "next/navigation";
import { renderTournamentWorkspacePage } from "../workspace-page";

const SECTIONS = new Set([
  "registrations",
  "fixtures",
  "standings",
  "rosters",
  "settings",
]);

export default async function EntitySectionPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section } = await params;
  if (!SECTIONS.has(section)) notFound();
  return renderTournamentWorkspacePage(id, { tab: section });
}

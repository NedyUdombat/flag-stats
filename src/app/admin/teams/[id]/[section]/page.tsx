import { notFound } from "next/navigation";
import { renderTeamWorkspacePage } from "../workspace-page";

const SECTIONS = new Set([
  "tournaments",
  "rosters",
  "members",
  "admins",
  "settings",
]);

export default async function EntitySectionPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section } = await params;
  if (!SECTIONS.has(section)) notFound();
  return renderTeamWorkspacePage(id, { tab: section });
}

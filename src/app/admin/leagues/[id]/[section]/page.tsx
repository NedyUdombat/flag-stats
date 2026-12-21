import { notFound } from "next/navigation";
import { renderLeagueWorkspacePage } from "../workspace-page";

const SECTIONS = new Set(["admins", "settings"]);

export default async function EntitySectionPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section } = await params;
  if (!SECTIONS.has(section)) notFound();
  return renderLeagueWorkspacePage(id, { tab: section });
}

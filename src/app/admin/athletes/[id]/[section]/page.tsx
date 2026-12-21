import { notFound } from "next/navigation";
import { renderAthleteWorkspacePage } from "../workspace-page";

const SECTIONS = new Set(["invitations", "teams", "tournaments", "settings"]);

export default async function EntitySectionPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section } = await params;
  if (!SECTIONS.has(section)) notFound();
  return renderAthleteWorkspacePage(id, { tab: section });
}

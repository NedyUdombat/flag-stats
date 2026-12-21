import { redirect } from "next/navigation";
import { renderTournamentWorkspacePage } from "./workspace-page";

export default async function AdminTournamentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    mode?: string;
    created?: string;
    saved?: string;
  }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (sp.tab === "overview") redirect(`/admin/tournaments/${id}/overview`);
  if (sp.tab && sp.tab !== "profile")
    redirect(`/admin/tournaments/${id}/${sp.tab}`);
  return renderTournamentWorkspacePage(id, sp);
}

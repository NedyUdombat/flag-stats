import { redirect } from "next/navigation";
import { renderLeagueWorkspacePage } from "./workspace-page";

export default async function SingleLeagueDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    mode?: string;
    created?: string;
    sent?: string;
    saved?: string;
    claimed?: string;
  }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (sp.tab === "overview") redirect(`/admin/leagues/${id}/overview`);
  if (sp.tab && sp.tab !== "profile")
    redirect(`/admin/leagues/${id}/${sp.tab}`);
  return renderLeagueWorkspacePage(id, sp);
}

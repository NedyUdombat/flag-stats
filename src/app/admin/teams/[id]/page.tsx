import { redirect } from "next/navigation";
import { renderTeamWorkspacePage } from "./workspace-page";

export default async function SingleTeamDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    created?: string;
    sent?: string;
    saved?: string;
    claimed?: string;
    added?: string;
    mode?: string;
  }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (sp.tab === "overview") redirect(`/admin/teams/${id}/overview`);
  if (sp.tab && sp.tab !== "profile") redirect(`/admin/teams/${id}/${sp.tab}`);
  return renderTeamWorkspacePage(id, sp);
}

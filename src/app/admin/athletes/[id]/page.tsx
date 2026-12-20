import { redirect } from "next/navigation";
import { renderAthleteWorkspacePage } from "./workspace-page";

export default async function AdminAthleteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    mode?: string;
    sent?: string;
    created?: string;
    saved?: string;
    claimed?: string;
    added?: string;
    tab?: string;
  }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (sp.tab === "overview") redirect(`/admin/athletes/${id}/overview`);
  if (sp.tab && sp.tab !== "profile")
    redirect(`/admin/athletes/${id}/${sp.tab}`);
  return renderAthleteWorkspacePage(id, sp);
}

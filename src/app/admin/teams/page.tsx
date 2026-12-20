import { redirect } from "next/navigation";

export default function AdminTeamsListRedirect() {
  redirect("/admin?tab=teams");
}

import { redirect } from "next/navigation";

export default function AdminLeaguesListRedirect() {
  redirect("/admin?tab=leagues");
}

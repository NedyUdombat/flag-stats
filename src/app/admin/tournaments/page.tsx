import { redirect } from "next/navigation";

export default function AdminTournamentsListRedirect() {
  redirect("/admin?tab=tournaments");
}

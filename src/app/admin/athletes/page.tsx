import { redirect } from "next/navigation";

export default function AdminAthletesListRedirect() {
  redirect("/admin?tab=athletes");
}

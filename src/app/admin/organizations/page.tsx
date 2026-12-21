import { redirect } from "next/navigation";

export default function AdminOrganizationsListRedirect() {
  redirect("/admin?tab=organizations");
}

import { redirect } from "next/navigation";

export const metadata = {
  title: "LA Fidelite | Admin Dashboard",
  description: "Open the La Fidelite admin dashboard.",
};

export default function AdminDashboardPage() {
  redirect("/admin-dashboard/analytics");
}

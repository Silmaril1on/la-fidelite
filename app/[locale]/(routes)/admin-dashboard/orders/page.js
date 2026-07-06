import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import { getAdminOrders } from "../../../lib/services/orders/orders";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../lib/services/user/userProfile";
import AdminOrders from "./AdminOrders";

export const metadata = {
  title: "LA Fidelite | Admin Orders",
  description: "Manage La Fidelite customer orders.",
};

const getCachedAdminOrders = unstable_cache(
  async () =>
    getAdminOrders({
      supabase: createSupabaseAdminClient(),
    }),
  ["admin-orders-v1"],
  {
    revalidate: 3600,
    tags: ["admin-orders"],
  },
);

export default async function AdminOrdersPage() {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    redirect("/login");
  }

  const profile = await getUserProfileById(supabase, user.id);

  if (!profile?.is_admin) {
    redirect("/");
  }

  const orders = await getCachedAdminOrders();

  return <AdminOrders initialOrders={orders} />;
}

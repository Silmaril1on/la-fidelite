import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import { getOrdersForUser } from "../../../lib/services/orders/orders";
import { getCurrentUser } from "../../../lib/services/user/userProfile";
import OrderList from "./OrderList";

export const metadata = {
  title: "LA Fidelite | Orders",
  description: "Review your La Fidelite orders.",
};

const getCachedOrders = unstable_cache(
  async (userId) =>
    getOrdersForUser({
      supabase: createSupabaseAdminClient(),
      userId,
    }),
  ["dashboard-orders-v1"],
  {
    revalidate: 3600,
    tags: ["orders"],
  },
);

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    redirect("/login");
  }

  const orders = await getCachedOrders(user.id);

  return (
    <OrderList
      orders={orders}
      title="Your orders"
      subTitle="Track your La Fidelite hat orders."
    />
  );
}

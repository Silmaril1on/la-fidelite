import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../lib/services/user/userProfile";
import { getCartItemsForUser } from "../../../lib/services/cart-items/cartItems";
import ShoppingCart from "./ShoppingCart";

export const metadata = {
  title: "LA Fidelite | Shopping Cart",
  description: "Review hats in your La Fidelite cart.",
};

const getCachedCartItems = unstable_cache(
  async (userId) =>
    getCartItemsForUser({
      supabase: createSupabaseAdminClient(),
      userId,
    }),
  ["dashboard-cart-items-v1"],
  {
    revalidate: 3600,
    tags: ["cart-items"],
  },
);

export default async function ShoppingCartPage() {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    redirect("/login");
  }

  const items = await getCachedCartItems(user.id);
  const profile = await getUserProfileById(createSupabaseAdminClient(), user.id);

  return <ShoppingCart items={items} profile={profile} />;
}

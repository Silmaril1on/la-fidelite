import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import { getCurrentUser } from "../../../lib/services/user/userProfile";
import { getFavoriteHatsForUser } from "../../../lib/services/favorites/favoriteHats";
import Favorites from "./Favorites";

export const metadata = {
  title: "LA Fidelite | Favorites",
  description: "Review your saved La Fidelite hats.",
};

const getCachedFavoriteHats = unstable_cache(
  async (userId) =>
    getFavoriteHatsForUser({
      supabase: createSupabaseAdminClient(),
      userId,
    }),
  ["dashboard-favorite-hats-v1"],
  {
    revalidate: 3600,
    tags: ["favorite-hats"],
  },
);

export default async function FavoritesPage() {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    redirect("/login");
  }

  const items = await getCachedFavoriteHats(user.id);

  return <Favorites items={items} />;
}

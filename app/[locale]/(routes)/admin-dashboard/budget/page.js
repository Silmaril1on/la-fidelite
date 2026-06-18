import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import HatBudget from "./HatBudget";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../lib/services/user/userProfile";
import { getAdminHatBudgets } from "../../../lib/services/hats/hadBudget";

export const metadata = {
  title: "LA Fidelite | Budget",
  description: "Review admin dashboard budget for La Fidelite.",
};

const BUDGET_LIMIT = 10;

const getCachedBudgetPage = unstable_cache(
  async (limit, offset) =>
    getAdminHatBudgets(createSupabaseAdminClient(), { limit, offset }),
  ["hat-budgets-page-sm-v1"],
  {
    revalidate: 3600,
    tags: ["hat-budgets"],
  },
);

const getRequestAdmin = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) return null;

  const profile = await getUserProfileById(supabase, user.id);

  return profile?.is_admin ? user : null;
};

export default async function BudgetPage() {
  const admin = await getRequestAdmin();
  const initialPage = admin
    ? await getCachedBudgetPage(BUDGET_LIMIT, 0)
    : { hats: [], count: 0, hasMore: false, nextOffset: 0 };

  return <HatBudget initialPage={initialPage} />;
}

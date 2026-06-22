import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import UpdateHats from "./UpdateHats";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../lib/services/user/userProfile";
import { getHatsForAdmin } from "../../../lib/services/hats/hats";

const ADMIN_HATS_LIMIT = 20;

const getCachedAdminHatsPage = unstable_cache(
  async (limit, offset) =>
    getHatsForAdmin(createSupabaseAdminClient(), { limit, offset }),
  ["admin-hats-page-admin-list-v2"],
  {
    revalidate: 3600,
    tags: ["admin-hats"],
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

const ViewHatsPage = async () => {
  const admin = await getRequestAdmin();
  const initialPage = admin
    ? await getCachedAdminHatsPage(ADMIN_HATS_LIMIT, 0)
    : { hats: [], count: 0, hasMore: false, nextOffset: 0 };

  return <UpdateHats initialPage={initialPage} />;
};

export default ViewHatsPage;

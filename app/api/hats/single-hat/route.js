import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../[locale]/lib/supabase/supabaseServer";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../[locale]/lib/services/user/userProfile";
import { getSingleHat } from "../../../[locale]/lib/services/hats/hats";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getRequestAdmin = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  const profile = await getUserProfileById(supabase, user.id);

  if (!profile?.is_admin) {
    throw new Error("Forbidden");
  }
};

export async function GET(request) {
  try {
    await getRequestAdmin();

    const { searchParams } = new URL(request.url);
    const hat = await getSingleHat(
      createSupabaseAdminClient(),
      searchParams.get("id"),
    );

    return NextResponse.json({ hat });
  } catch (error) {
    const status =
      error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

    return jsonError(error.message, status);
  }
}

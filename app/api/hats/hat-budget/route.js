import { revalidatePath, revalidateTag } from "next/cache";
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
import {
  getHatBudget,
  getAdminHatBudgets,
  upsertHatBudget,
} from "../../../[locale]/lib/services/hats/hadBudget";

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

  return user;
};

const getStatus = (error) =>
  error.message === "Unauthorized" ? 401 : error.message === "Forbidden" ? 403 : 400;

const revalidateBudget = () => {
  revalidateTag("hat-budgets");
  revalidatePath("/admin-dashboard/budget");
  revalidatePath("/admin-dashboard/view-hats");
};

export async function GET(request) {
  try {
    await getRequestAdmin();

    const { searchParams } = new URL(request.url);
    const hatId = searchParams.get("hatId");

    if (hatId) {
      const budget = await getHatBudget(createSupabaseAdminClient(), hatId);

      return NextResponse.json({ budget });
    }

    const result = await getAdminHatBudgets(createSupabaseAdminClient(), {
      limit: searchParams.get("limit"),
      offset: searchParams.get("offset"),
    });

    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function POST(request) {
  try {
    const user = await getRequestAdmin();
    const payload = await request.json();
    const budget = await upsertHatBudget({
      supabaseAdmin: createSupabaseAdminClient(),
      userId: user.id,
      payload,
    });

    revalidateBudget();

    return NextResponse.json({ budget }, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

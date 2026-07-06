import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../../[locale]/lib/supabase/supabaseServer";
import {
  getAdminOrders,
  updateAdminOrder,
} from "../../../[locale]/lib/services/orders/orders";
import {
  getCurrentUser,
  getUserProfileById,
} from "../../../[locale]/lib/services/user/userProfile";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getAdminContext = async () => {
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

  return { user, profile };
};

const getStatus = (error) => {
  if (error.message === "Unauthorized") return 401;
  if (error.message === "Forbidden") return 403;

  return 400;
};

const revalidateAdminOrders = () => {
  revalidateTag("orders");
  revalidateTag("admin-orders");
  revalidatePath("/dashboard/orders");
  revalidatePath("/admin-dashboard/orders");
};

export async function GET() {
  try {
    await getAdminContext();
    const orders = await getAdminOrders({
      supabase: createSupabaseAdminClient(),
    });

    return NextResponse.json({ orders });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function PATCH(request) {
  try {
    await getAdminContext();
    const payload = await request.json().catch(() => ({}));
    const order = await updateAdminOrder({
      supabaseAdmin: createSupabaseAdminClient(),
      orderId: payload.orderId,
      payload,
    });

    revalidateAdminOrders();

    return NextResponse.json({ order });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

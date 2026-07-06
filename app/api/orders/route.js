import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "../../[locale]/lib/supabase/supabaseServer";
import {
  createOrder,
  getOrdersForUser,
} from "../../[locale]/lib/services/orders/orders";
import { getCurrentUser } from "../../[locale]/lib/services/user/userProfile";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getRequestUser = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return { user, supabase };
};

const revalidateOrders = () => {
  revalidateTag("cart-items");
  revalidateTag("orders");
  revalidateTag("admin-orders");
  revalidatePath("/dashboard/shopping-cart");
  revalidatePath("/dashboard/orders");
  revalidatePath("/admin-dashboard/orders");
};

const getStatus = (error) => (error.message === "Unauthorized" ? 401 : 400);

export async function GET() {
  try {
    const { user } = await getRequestUser();
    const orders = await getOrdersForUser({
      supabase: createSupabaseAdminClient(),
      userId: user.id,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function POST(request) {
  try {
    const { user } = await getRequestUser();
    const payload = await request.json().catch(() => ({}));
    const order = await createOrder({
      supabaseAdmin: createSupabaseAdminClient(),
      userId: user.id,
      mode: payload.mode || "cart",
      customer: payload.customer || {},
      items: payload.items || [],
    });

    revalidateOrders();

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

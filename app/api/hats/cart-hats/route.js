import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../[locale]/lib/supabase/supabaseServer";
import {
  addCartHat,
  getCartHatState,
  updateCartHatQuantity,
} from "../../../[locale]/lib/services/cart-items/cartItems";
import { getCurrentUser } from "../../../[locale]/lib/services/user/userProfile";

const jsonError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

const getRequestContext = async () => {
  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const user = await getCurrentUser(supabase);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return { supabase, user };
};

const getRequestPayload = async (request) => {
  const { searchParams } = new URL(request.url);
  const queryHatId = searchParams.get("hatId");

  if (queryHatId) {
    return {
      hatId: queryHatId,
      quantity: Number(searchParams.get("quantity") || 1),
    };
  }

  try {
    return await request.json();
  } catch {
    return {};
  }
};

const getStatus = (error) => (error.message === "Unauthorized" ? 401 : 400);

const revalidateCart = () => {
  revalidateTag("cart-items");
  revalidatePath("/dashboard/shopping-cart");
};

export async function GET(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const payload = await getRequestPayload(request);
    const state = await getCartHatState({
      supabase,
      userId: user.id,
      hatId: payload?.hatId,
    });

    return NextResponse.json(state);
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const payload = await getRequestPayload(request);
    const state = await addCartHat({
      supabase,
      userId: user.id,
      hatId: payload?.hatId,
      quantity: payload?.quantity,
    });

    revalidateCart();

    return NextResponse.json(state, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function PATCH(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const payload = await getRequestPayload(request);
    const state = await updateCartHatQuantity({
      supabase,
      userId: user.id,
      hatId: payload?.hatId,
      quantity: payload?.quantity,
    });

    revalidateCart();

    return NextResponse.json(state);
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

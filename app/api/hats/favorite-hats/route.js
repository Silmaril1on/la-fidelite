import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../[locale]/lib/supabase/supabaseServer";
import { getCurrentUser } from "../../../[locale]/lib/services/user/userProfile";
import {
  addFavoriteHat,
  getFavoriteHatState,
  removeFavoriteHat,
} from "../../../[locale]/lib/services/favorites/favoriteHats";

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

const getHatIdFromRequest = async (request) => {
  const { searchParams } = new URL(request.url);
  const queryHatId = searchParams.get("hatId");

  if (queryHatId) return queryHatId;

  try {
    const body = await request.json();
    return body?.hatId;
  } catch {
    return null;
  }
};

const getStatus = (error) => (error.message === "Unauthorized" ? 401 : 400);

const revalidateFavorites = () => {
  revalidateTag("favorite-hats");
  revalidatePath("/dashboard/favorites");
};

export async function GET(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const state = await getFavoriteHatState({
      supabase,
      userId: user.id,
      hatId: await getHatIdFromRequest(request),
    });

    return NextResponse.json(state);
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const state = await addFavoriteHat({
      supabase,
      userId: user.id,
      hatId: await getHatIdFromRequest(request),
    });

    revalidateFavorites();

    return NextResponse.json(state, { status: 201 });
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

export async function DELETE(request) {
  try {
    const { supabase, user } = await getRequestContext();
    const state = await removeFavoriteHat({
      supabase,
      userId: user.id,
      hatId: await getHatIdFromRequest(request),
    });

    revalidateFavorites();

    return NextResponse.json(state);
  } catch (error) {
    return jsonError(error.message, getStatus(error));
  }
}

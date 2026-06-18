const FAVORITES_TABLE = "favorites";
const FAVORITE_HATS_API = "/api/hats/favorite-hats";

const assertFavoriteInput = ({ userId, hatId }) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  if (!hatId) {
    throw new Error("Hat id is required.");
  }
};

const parseFavoriteResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Unable to update favorites.");
  }

  return payload;
};

export const getFavoriteHatState = async ({ supabase, userId, hatId }) => {
  assertFavoriteInput({ userId, hatId });

  const { data, error } = await supabase
    .from(FAVORITES_TABLE)
    .select("id,user_id,hat_id,created_at")
    .eq("user_id", userId)
    .eq("hat_id", hatId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return {
    favorite: data ?? null,
    isFavorite: Boolean(data),
  };
};

export const addFavoriteHat = async ({ supabase, userId, hatId }) => {
  assertFavoriteInput({ userId, hatId });

  const { data, error } = await supabase
    .from(FAVORITES_TABLE)
    .upsert(
      {
        user_id: userId,
        hat_id: hatId,
      },
      {
        onConflict: "user_id,hat_id",
        ignoreDuplicates: false,
      },
    )
    .select("id,user_id,hat_id,created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    favorite: data,
    isFavorite: true,
  };
};

export const removeFavoriteHat = async ({ supabase, userId, hatId }) => {
  assertFavoriteInput({ userId, hatId });

  const { error } = await supabase
    .from(FAVORITES_TABLE)
    .delete()
    .eq("user_id", userId)
    .eq("hat_id", hatId);

  if (error) {
    throw new Error(error.message);
  }

  return {
    favorite: null,
    isFavorite: false,
  };
};

export const fetchFavoriteHatState = async (hatId) => {
  if (!hatId) return { favorite: null, isFavorite: false };

  return parseFavoriteResponse(
    await fetch(`${FAVORITE_HATS_API}?hatId=${encodeURIComponent(hatId)}`, {
      method: "GET",
      credentials: "same-origin",
    }),
  );
};

export const createFavoriteHat = async (hatId) =>
  parseFavoriteResponse(
    await fetch(FAVORITE_HATS_API, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hatId }),
    }),
  );

export const deleteFavoriteHat = async (hatId) =>
  parseFavoriteResponse(
    await fetch(FAVORITE_HATS_API, {
      method: "DELETE",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hatId }),
    }),
  );

const CART_ITEMS_TABLE = "cart_items";
const CART_HATS_API = "/api/hats/cart-hats";

const CART_HAT_SELECT = "id,name,slug,price,image";

const assertCartInput = ({ userId, hatId }) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  if (!hatId) {
    throw new Error("Hat id is required.");
  }
};

const parseCartResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Unable to update cart.");
  }

  return payload;
};

export const getCartHatState = async ({ supabase, userId, hatId }) => {
  assertCartInput({ userId, hatId });

  const { data, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .select("id,user_id,hat_id,quantity,created_at,updated_at")
    .eq("user_id", userId)
    .eq("hat_id", hatId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return {
    cartItem: data ?? null,
    quantity: Number(data?.quantity ?? 0),
  };
};

export const addCartHat = async ({ supabase, userId, hatId, quantity = 1 }) => {
  assertCartInput({ userId, hatId });

  const amount = Math.max(1, Number(quantity) || 1);
  const current = await getCartHatState({ supabase, userId, hatId });

  if (current.cartItem) {
    const nextQuantity = current.quantity + amount;
    const { data, error } = await supabase
      .from(CART_ITEMS_TABLE)
      .update({
        quantity: nextQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id", current.cartItem.id)
      .eq("user_id", userId)
      .select("id,user_id,hat_id,quantity,created_at,updated_at")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      cartItem: data,
      quantity: Number(data.quantity ?? 0),
    };
  }

  const { data, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .insert({
      user_id: userId,
      hat_id: hatId,
      quantity: amount,
    })
    .select("id,user_id,hat_id,quantity,created_at,updated_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    cartItem: data,
    quantity: Number(data.quantity ?? 0),
  };
};

export const updateCartHatQuantity = async ({
  supabase,
  userId,
  hatId,
  quantity = 1,
}) => {
  assertCartInput({ userId, hatId });

  const amount = Math.max(1, Number(quantity) || 1);
  const { data, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .update({
      quantity: amount,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("hat_id", hatId)
    .select("id,user_id,hat_id,quantity,created_at,updated_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    cartItem: data,
    quantity: Number(data.quantity ?? 0),
  };
};

export const getCartItemsForUser = async ({ supabase, userId }) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .select(
      `id,user_id,hat_id,quantity,created_at,updated_at,hats:hat_id(${CART_HAT_SELECT})`,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || [])
    .map((item) => ({
      id: item.id,
      quantity: Number(item.quantity ?? 0),
      created_at: item.created_at,
      updated_at: item.updated_at,
      hat: item.hats,
    }))
    .filter((item) => item.hat);
};

export const fetchCartHatState = async (hatId) => {
  if (!hatId) return { cartItem: null, quantity: 0 };

  return parseCartResponse(
    await fetch(`${CART_HATS_API}?hatId=${encodeURIComponent(hatId)}`, {
      method: "GET",
      credentials: "same-origin",
    }),
  );
};

export const createCartHat = async (hatId, quantity = 1) =>
  parseCartResponse(
    await fetch(CART_HATS_API, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hatId, quantity }),
    }),
  );

export const setCartHatQuantity = async (hatId, quantity = 1) =>
  parseCartResponse(
    await fetch(CART_HATS_API, {
      method: "PATCH",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hatId, quantity }),
    }),
  );

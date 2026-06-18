const HAT_COSTS_TABLE = "hat_costs";
const HAT_BUDGET_API = "/api/hats/hat-budget";
const BAG_SIZES = ["SM", "XL"];

const toNumber = (value, fallback = 0) => {
  if (value === null || value === undefined || value === "") return fallback;

  const nextValue = Number(value);

  return Number.isFinite(nextValue) ? nextValue : fallback;
};

const normalizeMaterials = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      const name = String(item?.name || "").trim();

      if (!name) return null;

      return {
        name,
        unit_cost: toNumber(item?.unit_cost),
        weight_cost: toNumber(item?.weight_cost),
      };
    })
    .filter(Boolean);
};

const normalizeBudgetPayload = (payload = {}) => {
  const hatId = payload.hat_id || payload.hatId;

  if (!hatId) {
    throw new Error("Hat id is required.");
  }

  const bagSize = String(payload.bag_size || payload.bagSize || "SM").toUpperCase();

  if (!BAG_SIZES.includes(bagSize)) {
    throw new Error("Bag size must be SM or XL.");
  }

  return {
    hat_id: hatId,
    base_hat_cost: toNumber(payload.base_hat_cost),
    base_hat_weight_cost: toNumber(payload.base_hat_weight_cost),
    materials: normalizeMaterials(payload.materials),
    bag_size: bagSize,
    bag_cost: toNumber(payload.bag_cost),
    bag_sticker_cost: toNumber(payload.bag_sticker_cost),
    notes: String(payload.notes || "").trim() || null,
  };
};

const parseBudgetResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Unable to update hat budget.");
  }

  return payload;
};

export const getHatBudget = async (supabaseAdmin, hatId) => {
  if (!hatId) return null;

  const { data, error } = await supabaseAdmin
    .from(HAT_COSTS_TABLE)
    .select("*")
    .eq("hat_id", hatId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const upsertHatBudget = async ({ supabaseAdmin, userId, payload }) => {
  const nextPayload = {
    ...normalizeBudgetPayload(payload),
    created_by: userId || null,
  };

  const { data, error } = await supabaseAdmin
    .from(HAT_COSTS_TABLE)
    .upsert(nextPayload, { onConflict: "hat_id" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getAdminHatBudgets = async (
  supabaseAdmin,
  { limit = 10, offset = 0 } = {},
) => {
  const safeLimit = Math.max(1, Number(limit) || 10);
  const safeOffset = Math.max(0, Number(offset) || 0);
  const from = safeOffset;
  const to = safeOffset + safeLimit - 1;
  const { data, error, count } = await supabaseAdmin
    .from("hats")
    .select(
      "id,name,image_sm:image->>sm,price,hat_costs(id,base_hat_cost,base_hat_weight_cost,materials,bag_size,bag_cost,bag_sticker_cost,notes,created_at,updated_at)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  const hats = (data || []).map((hat) => ({
    id: hat.id,
    name: hat.name,
    price: hat.price,
    image: hat.image_sm ? { sm: hat.image_sm } : null,
    budget: Array.isArray(hat.hat_costs)
      ? hat.hat_costs[0] || null
      : hat.hat_costs || null,
  }));

  return {
    hats,
    count: count ?? hats.length,
    hasMore: safeOffset + hats.length < (count ?? hats.length),
    nextOffset: safeOffset + hats.length,
  };
};

export const createHatBudget = async (payload) =>
  parseBudgetResponse(
    await fetch(HAT_BUDGET_API, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }),
  );

export const fetchHatBudget = async (hatId) =>
  parseBudgetResponse(
    await fetch(`${HAT_BUDGET_API}?hatId=${encodeURIComponent(hatId)}`, {
      method: "GET",
      credentials: "same-origin",
    }),
  );

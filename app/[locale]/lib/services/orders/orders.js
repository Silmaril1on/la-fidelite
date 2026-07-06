import { getCartItemsForUser } from "../cart-items/cartItems";

const ORDERS_TABLE = "orders";
const ORDER_ITEMS_TABLE = "order_items";
const CART_ITEMS_TABLE = "cart_items";
const HATS_TABLE = "hats";

const ORDER_SELECT = `
  id,user_id,customer_name,customer_email,customer_phone,country,city,address,
  delivery_note,location_url,status,payment_status,payment_method,subtotal,
  shipping_price,tax_price,total,admin_note,created_at,updated_at,
  order_items:order_items(
    id,order_id,hat_id,hat_name,hat_slug,hat_image,quantity,unit_price,
    total_price,selected_size,selected_color,created_at
  )
`;

const HAT_SELECT = "id,name,slug,price,image";

const toText = (value) => String(value ?? "").trim();
const toOptionalText = (value) => toText(value) || null;
const toMoney = (value) => Number(Number(value || 0).toFixed(2));

const requiredText = (value, label) => {
  const text = toText(value);

  if (!text) {
    throw new Error(`${label} is required.`);
  }

  return text;
};

const normalizeOrderItem = (item) => ({
  hat_id: item.hat?.id || item.hat_id || null,
  hat_name: item.hat?.name || item.hat_name || "Untitled hat",
  hat_slug: item.hat?.slug || item.hat_slug || null,
  hat_image: item.hat?.image || item.hat_image || null,
  quantity: Math.max(1, Number(item.quantity || 1)),
  unit_price: toMoney(item.hat?.price ?? item.unit_price),
  selected_size: toOptionalText(item.selected_size),
  selected_color: toOptionalText(item.selected_color),
});

const normalizeOrder = (order) => ({
  ...order,
  subtotal: Number(order.subtotal || 0),
  shipping_price: Number(order.shipping_price || 0),
  tax_price: Number(order.tax_price || 0),
  total: Number(order.total || 0),
  items: (order.order_items || []).map((item) => ({
    ...item,
    quantity: Number(item.quantity || 0),
    unit_price: Number(item.unit_price || 0),
    total_price: Number(item.total_price || 0),
  })),
});

const buildOrderPayload = ({ userId, customer, items }) => {
  if (!items.length) {
    throw new Error("Add at least one hat before placing an order.");
  }

  const subtotal = toMoney(
    items.reduce(
      (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 1),
      0,
    ),
  );
  const shippingPrice = toMoney(customer.shipping_price);
  const taxPrice = toMoney(customer.tax_price);

  return {
    user_id: userId || null,
    customer_name: requiredText(customer.customer_name, "Name"),
    customer_email: requiredText(customer.customer_email, "Email"),
    customer_phone: requiredText(customer.customer_phone, "Phone"),
    country: toOptionalText(customer.country),
    city: toOptionalText(customer.city),
    address: requiredText(customer.address, "Address"),
    delivery_note: toOptionalText(customer.delivery_note),
    location_url: toOptionalText(customer.location_url),
    payment_method: toOptionalText(customer.payment_method),
    subtotal,
    shipping_price: shippingPrice,
    tax_price: taxPrice,
    total: toMoney(subtotal + shippingPrice + taxPrice),
  };
};

const insertOrderWithItems = async ({ supabaseAdmin, userId, customer, items }) => {
  const normalizedItems = items.map(normalizeOrderItem);
  const orderPayload = buildOrderPayload({
    userId,
    customer,
    items: normalizedItems,
  });

  const { data: order, error: orderError } = await supabaseAdmin
    .from(ORDERS_TABLE)
    .insert(orderPayload)
    .select(ORDER_SELECT)
    .single();

  if (orderError) {
    throw new Error(orderError.message);
  }

  const orderItems = normalizedItems.map((item) => ({
    order_id: order.id,
    hat_id: item.hat_id,
    hat_name: item.hat_name,
    hat_slug: item.hat_slug,
    hat_image: item.hat_image,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total_price: toMoney(item.unit_price * item.quantity),
    selected_size: item.selected_size,
    selected_color: item.selected_color,
  }));

  const { error: itemsError } = await supabaseAdmin
    .from(ORDER_ITEMS_TABLE)
    .insert(orderItems);

  if (itemsError) {
    await supabaseAdmin.from(ORDERS_TABLE).delete().eq("id", order.id);
    throw new Error(itemsError.message);
  }

  return getOrderById({ supabase: supabaseAdmin, orderId: order.id });
};

export const createOrderFromCart = async ({ supabaseAdmin, userId, customer }) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const cartItems = await getCartItemsForUser({ supabase: supabaseAdmin, userId });
  const order = await insertOrderWithItems({
    supabaseAdmin,
    userId,
    customer,
    items: cartItems,
  });

  await supabaseAdmin.from(CART_ITEMS_TABLE).delete().eq("user_id", userId);

  return order;
};

export const createOrderFromItems = async ({
  supabaseAdmin,
  userId,
  customer,
  items,
}) => {
  const requestedItems = Array.isArray(items) ? items : [];
  const hatIds = requestedItems.map((item) => item.hat_id || item.hatId).filter(Boolean);

  if (!hatIds.length) {
    throw new Error("Add at least one hat before placing an order.");
  }

  const { data: hats, error } = await supabaseAdmin
    .from(HATS_TABLE)
    .select(HAT_SELECT)
    .in("id", hatIds);

  if (error) {
    throw new Error(error.message);
  }

  const hatsById = new Map((hats || []).map((hat) => [hat.id, hat]));
  const orderItems = requestedItems.map((item) => {
    const hatId = item.hat_id || item.hatId;
    const hat = hatsById.get(hatId);

    if (!hat) {
      throw new Error("One of the selected hats is no longer available.");
    }

    return {
      hat,
      quantity: item.quantity,
      selected_size: item.selected_size,
      selected_color: item.selected_color,
    };
  });

  return insertOrderWithItems({
    supabaseAdmin,
    userId,
    customer,
    items: orderItems,
  });
};

export const getOrderById = async ({ supabase, orderId }) => {
  const { data, error } = await supabase
    .from(ORDERS_TABLE)
    .select(ORDER_SELECT)
    .eq("id", orderId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeOrder(data);
};

export const getOrdersForUser = async ({ supabase, userId }) => {
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase
    .from(ORDERS_TABLE)
    .select(ORDER_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map(normalizeOrder);
};

export const getAdminOrders = async ({ supabase }) => {
  const { data, error } = await supabase
    .from(ORDERS_TABLE)
    .select(ORDER_SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map(normalizeOrder);
};

export const updateAdminOrder = async ({ supabaseAdmin, orderId, payload }) => {
  if (!orderId) {
    throw new Error("Order id is required.");
  }

  const updates = {
    updated_at: new Date().toISOString(),
  };

  ["status", "payment_status", "payment_method", "admin_note"].forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      updates[field] = toOptionalText(payload[field]);
    }
  });

  const { data, error } = await supabaseAdmin
    .from(ORDERS_TABLE)
    .update(updates)
    .eq("id", orderId)
    .select(ORDER_SELECT)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeOrder(data);
};

export const createOrder = async ({ mode = "cart", ...options }) =>
  mode === "items" ? createOrderFromItems(options) : createOrderFromCart(options);

export const submitOrder = async (payload) => {
  const response = await fetch("/api/orders", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Unable to place order.");
  }

  return data;
};

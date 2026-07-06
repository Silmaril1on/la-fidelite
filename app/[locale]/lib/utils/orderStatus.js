export const orderStatusOptions = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
];

export const paymentStatusOptions = [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
];

const statusStyles = {
  pending: "border-yellow-400/60 bg-yellow-500/40 text-yellow-400",
  confirmed: "border-sky-300/60 bg-sky-500/40 text-sky-400",
  preparing: "border-violet-300/60 bg-violet-500/40 text-violet-400",
  shipped: "border-cyan-300/60 bg-cyan-500/40 text-cyan-400",
  delivered: "border-emerald-300/60 bg-emerald-500/40 text-emerald-400",
  cancelled: "border-crimson/60 bg-crimson/40 text-red-400",
};

const paymentStyles = {
  unpaid: "order-yellow-400/60 bg-yellow-500/40 text-yellow-400",
  pending: "border-sky-300/60 bg-sky-500/40 text-sky-400",
  paid: "border-emerald-300/60 bg-emerald-500/40 text-emerald-400",
  failed: "border-crimson/60 bg-crimson/40 text-red-400",
  refunded: "border-violet-300/60 bg-violet-500/40 text-violet-400",
};

export const getOrderStatusClassName = (status) =>
  statusStyles[status] || "border-gold/40 bg-gold/10 text-gold";

export const getPaymentStatusClassName = (status) =>
  paymentStyles[status] || "border-gold/40 bg-gold/10 text-gold";

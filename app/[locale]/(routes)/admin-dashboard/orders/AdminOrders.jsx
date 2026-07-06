"use client";

import Image from "next/image";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiMapPin, FiPackage } from "react-icons/fi";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import { formatPrice, formatTime } from "@/app/[locale]/lib/utils/helpers";
import {
  getOrderStatusClassName,
  getPaymentStatusClassName,
  orderStatusOptions,
  paymentStatusOptions,
} from "@/app/[locale]/lib/utils/orderStatus";
import CardContainer from "@/app/[locale]/components/containers/CardContainer";
import { CountryFlags } from "@/app/[locale]/components/elements/CountryFlags";

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.sm || image.md || image.lg || "";
};

const updateOrder = async (payload) => {
  const response = await fetch("/api/admin/orders", {
    method: "PATCH",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not update order.");
  }

  return data.order;
};

const StatusPills = ({
  label,
  options,
  value,
  type = "order",
  disabled = false,
  onChange,
}) => (
  <div>
    <p className="text-xs  capitalize text-chino">{label}</p>
    <div className="mt-0.5 grid grid-cols-3 gap-1.5 ">
      {options.map((option) => {
        const isActive = option === value;
        const colorClass =
          type === "payment"
            ? getPaymentStatusClassName(option)
            : getOrderStatusClassName(option);

        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            disabled={disabled}
            aria-pressed={isActive}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase transition hover:opacity-100 disabled:cursor-wait ${colorClass} ${
              isActive ? "opacity-100" : "opacity-30"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  </div>
);

export default function AdminOrders({ initialOrders = [] }) {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState(initialOrders);
  const [noteDrafts, setNoteDrafts] = useState(() =>
    Object.fromEntries(
      initialOrders.map((order) => [order.id, order.admin_note || ""]),
    ),
  );
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [savingKey, setSavingKey] = useState(null);

  const saveOrderPatch = async ({
    orderId,
    payload,
    successMessage,
    onSuccess,
  }) => {
    setSavingKey(`${orderId}:${Object.keys(payload).join(",")}`);

    try {
      const order = await updateOrder({
        orderId,
        ...payload,
      });

      setOrders((current) =>
        current.map((currentOrder) =>
          currentOrder.id === order.id ? order : currentOrder,
        ),
      );
      onSuccess?.(order);
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: successMessage || `Order #${order.id.slice(0, 8)} updated.`,
        }),
      );
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: error.message,
        }),
      );
    } finally {
      setSavingKey(null);
    }
  };

  const updateOrderStatus = (order, field, value) => {
    if (order[field] === value) return;

    saveOrderPatch({
      orderId: order.id,
      payload: { [field]: value },
      successMessage: `Order #${order.id.slice(0, 8)} updated.`,
    });
  };

  const saveNote = (order) => {
    const adminNote = noteDrafts[order.id] || "";

    saveOrderPatch({
      orderId: order.id,
      payload: { admin_note: adminNote },
      successMessage: `Order #${order.id.slice(0, 8)} note saved.`,
      onSuccess: () => setEditingNoteId(null),
    });
  };

  return (
    <SectionContainer
      title="Orders"
      subTitle="Customer checkout requests and delivery status."
      className="rounded-md bg-primary-bg"
      innerLayout="mt-4 space-y-4"
    >
      {!orders.length && (
        <div className="rounded-md bg-chocolate/25 p-6 text-center text-cream">
          <p className="text-lg font-black">No orders yet.</p>
          <p className="mt-1 text-sm text-cream/70">
            New customer orders will appear here.
          </p>
        </div>
      )}

      {orders.map((order) => {
        const isSavingStatus = savingKey === `${order.id}:status`;
        const isSavingPayment = savingKey === `${order.id}:payment_status`;
        const isSavingNote = savingKey === `${order.id}:admin_note`;
        const isEditingNote = editingNoteId === order.id;

        return (
          <CardContainer
            key={order.id}
            contentClassName="grid gap-4 xl:grid-cols-[2fr_1fr]"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-chino/25 pb-3">
                <div>
                  <p className="text-xs font-black uppercase text-chino">
                    Order #{order.id.slice(0, 8)}
                  </p>
                  <h3 className="mt-1 uppercase text-xl font-black">
                    {order.customer_name}
                  </h3>
                  <CountryFlags
                    title
                    data={{ country: order.country, city: order.city }}
                  />
                  <p className="text-xs text-cream/70">
                    {order.customer_email}
                  </p>
                  <p className="text-xs text-cream/70">
                    {order.customer_phone}
                  </p>
                  {order.location_url ? (
                    <a
                      href={order.location_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-start gap-1.5 text-xs text-cream/80 transition-colors hover:text-cream"
                    >
                      <FiMapPin
                        aria-hidden="true"
                        className="mt-0.5 size-3 shrink-0 text-gold"
                      />
                      <span>{order.address}</span>
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-cream/80">
                      {order.address}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xl font-black">
                    {formatPrice(order.total)}
                  </p>
                  <p className="text-xs text-chino">
                    {formatTime(order.created_at)}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {order.items.map((item) => {
                  const imageSrc = getImageSrc(item.hat_image);

                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3"
                    >
                      <div className="relative flex size-14 items-center justify-center overflow-hidden rounded-sm bg-primary-bg text-gold/70">
                        {imageSrc ? (
                          <Image
                            src={imageSrc}
                            alt={item.hat_name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <FiPackage aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {item.hat_name}
                        </p>
                        <p className="text-xs text-chino">
                          {item.quantity} x {formatPrice(item.unit_price)}
                        </p>
                      </div>
                      <p className="text-sm font-black">
                        {formatPrice(item.total_price)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-md bg-primary-bg/60 p-3 text-sm">
                {order.delivery_note && (
                  <p className="mt-2 text-cream/70">{order.delivery_note}</p>
                )}
              </div>
            </div>

            <aside className="space-y-4 rounded-md bg-primary-bg/60 p-3">
              <div className="space-y-4">
                <StatusPills
                  label="Status"
                  options={orderStatusOptions}
                  value={order.status}
                  disabled={isSavingStatus}
                  onChange={(status) =>
                    updateOrderStatus(order, "status", status)
                  }
                />
                <StatusPills
                  label="Payment Status"
                  options={paymentStatusOptions}
                  value={order.payment_status}
                  type="payment"
                  disabled={isSavingPayment}
                  onChange={(status) =>
                    updateOrderStatus(order, "payment_status", status)
                  }
                />
              </div>

              <div className="border-t border-chino/25 pt-4">
                {isEditingNote ? (
                  <div className="space-y-3">
                    <TextArea
                      label="Admin note"
                      value={noteDrafts[order.id] || ""}
                      onChange={(event) =>
                        setNoteDrafts((current) => ({
                          ...current,
                          [order.id]: event.target.value,
                        }))
                      }
                      rows={3}
                    />
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNoteDrafts((current) => ({
                            ...current,
                            [order.id]: order.admin_note || "",
                          }));
                          setEditingNoteId(null);
                        }}
                        disabled={isSavingNote}
                        className="px-3 py-2 text-xs font-black uppercase text-chino transition hover:text-cream disabled:cursor-wait disabled:opacity-60"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveNote(order)}
                        disabled={isSavingNote}
                        className="rounded-sm bg-gold px-3 py-2 text-xs font-black uppercase text-primary-bg transition hover:bg-cream disabled:cursor-wait disabled:opacity-60"
                      >
                        {isSavingNote ? "Saving" : "Save note"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setNoteDrafts((current) => ({
                          ...current,
                          [order.id]: order.admin_note || "",
                        }));
                        setEditingNoteId(order.id);
                      }}
                      className="text-xs font-black uppercase text-gold underline-offset-4 transition hover:underline"
                    >
                      {order.admin_note ? "Edit note" : "Add note"}
                    </button>
                    {order.admin_note && (
                      <p className="mt-2 text-sm leading-6 text-cream/75">
                        {order.admin_note}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </CardContainer>
        );
      })}
    </SectionContainer>
  );
}

"use client";

import { useMemo, useState } from "react";
import Button from "@/app/[locale]/components/buttons/Button";
import Input from "@/app/[locale]/components/forms/Input";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import { submitOrder } from "@/app/[locale]/lib/services/orders/orders";
import { formatPrice } from "@/app/[locale]/lib/utils/helpers";

const getProfileName = (profile) =>
  [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
  profile?.display_name ||
  "";

const buildEmptyForm = () => ({
  customer_name: "",
  customer_email: "",
  customer_phone: "",
  country: "",
  city: "",
  address: "",
  location_url: "",
  delivery_note: "",
});

const buildProfileForm = (profile) => ({
  ...buildEmptyForm(),
  customer_name: getProfileName(profile),
  customer_email: profile?.email || "",
  customer_phone: profile?.phone_number || "",
  country: profile?.country || "",
  city: profile?.city || "",
  address: profile?.address || "",
  location_url: profile?.location_url || "",
});

const summaryFromItems = (items) => {
  const totalQuantity = items.reduce(
    (sum, item) => sum + Math.max(1, Number(item.quantity || 1)),
    0,
  );
  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      Number(item.hat?.price || item.unit_price || 0) *
        Number(item.quantity || 1),
    0,
  );

  return { subtotal, totalQuantity };
};

export default function OrderCheckoutModal({
  isOpen,
  onClose,
  profile,
  items = [],
  mode = "cart",
  onOrdered,
}) {
  const [form, setForm] = useState(buildEmptyForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const summary = useMemo(() => summaryFromItems(items), [items]);
  const hasProfileDetails = Boolean(
    profile?.display_name ||
    profile?.first_name ||
    profile?.last_name ||
    profile?.email ||
    profile?.phone_number ||
    profile?.country ||
    profile?.city ||
    profile?.address ||
    profile?.location_url,
  );

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const fillProfileDetails = () => {
    setError("");
    setForm(buildProfileForm(profile));
  };

  const handleSubmit = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      const payload = {
        mode,
        customer: form,
        items: items.map((item) => ({
          hat_id: item.hat?.id || item.hat_id,
          quantity: item.quantity,
          selected_size: item.selected_size,
          selected_color: item.selected_color,
        })),
      };
      const result = await submitOrder(payload);
      onOrdered?.(result.order);
      onClose();
      setForm(buildEmptyForm());
    } catch (orderError) {
      setError(orderError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="Complete your order"
      maxWidth="max-w-5xl"
      onSubmit={handleSubmit}
      submitText="Place order"
      loading={isSubmitting}
      disabled={!items.length}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-chocolate/25 p-3">
            <div>
              <p className="text-xs font-black uppercase text-cream">
                Delivery details
              </p>
              <p className=" text-xs text-cream/70">
                Fill these for this order, or copy your saved profile details.
              </p>
            </div>
            <Button
              text="Use my profile details"
              size="sm"
              variant="outline"
              onClick={fillProfileDetails}
              disabled={!hasProfileDetails || isSubmitting}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Input
              label="Name"
              value={form.customer_name}
              onChange={updateField("customer_name")}
              autoComplete="name"
              required
            />
            <Input
              label="Email"
              type="email"
              value={form.customer_email}
              onChange={updateField("customer_email")}
              autoComplete="email"
              required
            />
            <Input
              label="Phone"
              value={form.customer_phone}
              onChange={updateField("customer_phone")}
              autoComplete="tel"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Input
              label="Country"
              value={form.country}
              onChange={updateField("country")}
              autoComplete="country-name"
            />
            <Input
              label="City"
              value={form.city}
              onChange={updateField("city")}
              autoComplete="address-level2"
            />
            <Input
              label="Address"
              value={form.address}
              onChange={updateField("address")}
              autoComplete="street-address"
              required
            />
            <Input
              label="Location URL"
              name="location_url"
              value={form.location_url}
              onChange={updateField("location_url")}
              autoComplete="url"
              onLocationError={(locationError) => setError(locationError.message)}
            />
          </div>

          <div>
            <TextArea
              label="Delivery note"
              value={form.delivery_note}
              onChange={updateField("delivery_note")}
              rows={4}
            />
          </div>
        </div>

        <aside className="h-fit rounded-md bg-chocolate/25 p-4 text-cream">
          <p className="text-xs font-black uppercase text-chino">
            Order summary
          </p>
          <div className="mt-4 space-y-3 border-y border-chino/25 py-4 text-sm">
            {items.map((item) => (
              <div
                key={item.id || item.hat?.id}
                className="flex justify-between gap-3"
              >
                <span className="min-w-0 truncate text-chino">
                  {item.hat?.name || item.hat_name || "Hat"} x {item.quantity}
                </span>
                <span className="font-bold">
                  {formatPrice(
                    Number(item.hat?.price || item.unit_price || 0) *
                      Number(item.quantity || 1),
                  )}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between gap-3 text-sm font-bold">
            <span className="text-chino">Items</span>
            <span>{summary.totalQuantity}</span>
          </div>
          <div className="mt-3 flex justify-between gap-3 text-lg font-black">
            <span>Total</span>
            <span>{formatPrice(summary.subtotal)}</span>
          </div>
        </aside>
      </div>

      {error && (
        <p className="mt-4 text-sm font-semibold text-crimson">{error}</p>
      )}
    </ModalContainer>
  );
}

"use client";

import { FiShoppingBag } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import CardContainer from "@/app/[locale]/components/containers/CardContainer";
import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import HatCard from "../../admin-dashboard/components/HatCard";

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(Number(price)));
};

const CartItem = ({ item }) => {
  const hat = item.hat;
  const quantity = Number(item.quantity || 1);
  const lineTotal = Number(hat?.price || 0) * quantity;

  return (
    <CardContainer contentClassName="grid gap-4 lg:grid-cols-[minmax(18rem,1fr)_auto] lg:items-center">
      <HatCard hat={hat} className="bg-transparent p-0" />

      <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
        <div className="text-sm font-bold text-cream/80">
          <p>Quantity {quantity}</p>
          <p className="text-lg font-black text-gold">
            Total {formatPrice(lineTotal)}
          </p>
        </div>
        <Button
          text="Order hat"
          icon={<FiShoppingBag aria-hidden="true" />}
          className="shrink-0"
        />
      </div>
    </CardContainer>
  );
};

export default function ShoppingCart({ items = [] }) {
  if (!items.length) {
    return (
      <EmptyData
        title="Shopping cart"
        subTitle="Hats you are preparing to order."
        message="No cart items found."
        variant="adminPanel"
      />
    );
  }

  return (
    <section className="flex h-full w-full flex-col rounded-md bg-primary-bg p-3">
      <div className="leading-none">
        <h2 className="text-2xl font-bold text-primary-text">Shopping cart</h2>
        <p className="text-sm leading-none text-secondary-text">
          Hats you are preparing to order.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        {items.map((item) => (
          <CartItem key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

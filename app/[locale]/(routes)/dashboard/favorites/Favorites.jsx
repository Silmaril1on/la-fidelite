"use client";

import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import ProductCard from "@/app/[locale]/components/containers/ProductCard";

export default function Favorites({ items = [] }) {
  if (!items.length) {
    return (
      <EmptyData
        title="Favorites"
        subTitle="Your saved La Fidelite hats."
        message="No favorite hats found."
        variant="adminPanel"
      />
    );
  }

  return (
    <section className="flex h-full w-full flex-col rounded-md bg-primary-bg p-3">
      <div className="leading-none">
        <h2 className="text-2xl font-bold text-primary-text">Favorites</h2>
        <p className="text-sm leading-none text-secondary-text">
          Your saved La Fidelite hats.
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} hat={item.hat} />
        ))}
      </div>
    </section>
  );
}

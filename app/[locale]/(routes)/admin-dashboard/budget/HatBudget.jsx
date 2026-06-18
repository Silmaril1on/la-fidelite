"use client";

import { useCallback, useMemo, useState } from "react";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import usePagination from "@/app/[locale]/lib/hooks/usePagination";
import HatCard from "../components/HatCard";

const fetchBudgetHats = async ({ limit, offset }) => {
  const response = await fetch(
    `/api/hats/hat-budget?limit=${limit}&offset=${offset}`,
  );
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Could not load hat budgets.");
  }

  return {
    items: result.hats,
    hasMore: result.hasMore,
    nextOffset: result.nextOffset,
  };
};

const numberValue = (value) => Number(value || 0);

const formatHatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(Number(price)));
};

const BudgetDetail = ({ hat }) => {
  const budget = hat?.budget;
  const materials = Array.isArray(budget?.materials) ? budget.materials : [];
  const materialTotal = materials.reduce(
    (sum, item) =>
      sum + numberValue(item.unit_cost) + numberValue(item.weight_cost),
    0,
  );
  const total =
    numberValue(budget?.base_hat_cost) +
    numberValue(budget?.base_hat_weight_cost) +
    numberValue(budget?.bag_cost) +
    numberValue(budget?.bag_sticker_cost) +
    materialTotal;

  if (!hat) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-md border border-chino text-sm font-bold uppercase text-secondary-text">
        Select a hat.
      </div>
    );
  }

  if (!budget) {
    return (
      <div className="rounded-md border border-chino bg-secondary-bg p-4">
        <h3 className="text-xl font-black text-gold">{hat.name}</h3>
        <p className="mt-2 text-sm text-primary-text">
          No budget has been created for this hat yet.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-chino bg-secondary-bg p-4 text-primary-text">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-gold">{hat.name}</h3>
          <p className="text-sm font-bold text-secondary-text">
            Retail price {formatHatPrice(hat.price)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase text-secondary-text">
            Total cost
          </p>
          <p className="text-2xl font-black text-gold">
            {formatHatPrice(total)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <BudgetMetric label="Base cost" value={budget.base_hat_cost} />
        <BudgetMetric
          label="Base weight cost"
          value={budget.base_hat_weight_cost}
        />
        <BudgetMetric label="Bag size" value={budget.bag_size} plain />
        <BudgetMetric label="Bag cost" value={budget.bag_cost} />
        <BudgetMetric label="Sticker cost" value={budget.bag_sticker_cost} />
        <BudgetMetric label="Materials cost" value={materialTotal} />
      </div>

      <div className="mt-5">
        <h4 className="text-sm font-black uppercase text-gold">Materials</h4>
        {materials.length ? (
          <div className="mt-2 space-y-2">
            {materials.map((material, index) => (
              <div
                key={`${material.name}-${index}`}
                className="grid gap-2 rounded-sm bg-primary-bg p-2 text-xs font-bold text-primary-text sm:grid-cols-3"
              >
                <span>{material.name}</span>
                <span>{formatHatPrice(material.unit_cost)}</span>
                <span>{formatHatPrice(material.weight_cost)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-secondary-text">
            No material costs.
          </p>
        )}
      </div>

      {budget.notes && (
        <p className="mt-4 whitespace-pre-wrap rounded-sm bg-primary-bg p-3 text-sm text-primary-text">
          {budget.notes}
        </p>
      )}
    </div>
  );
};

const BudgetMetric = ({ label, value, plain = false }) => (
  <div className="rounded-sm bg-primary-bg p-3">
    <p className="text-[10px] font-bold uppercase text-secondary-text">
      {label}
    </p>
    <p className="text-lg font-black text-primary-text">
      {plain ? value || "-" : formatHatPrice(value)}
    </p>
  </div>
);

export default function HatBudget({ initialPage }) {
  const [selectedHatId, setSelectedHatId] = useState(
    initialPage?.hats?.[0]?.id || null,
  );
  const fetchPage = useCallback(
    ({ limit, offset }) => fetchBudgetHats({ limit, offset }),
    [],
  );
  const {
    error,
    hasMore,
    isLoading,
    isLoadingMore,
    items: hats,
    loadMore,
  } = usePagination({
    key: "hat-budgets",
    fetchPage,
    initialPage,
    limit: 10,
  });
  const selectedHat = useMemo(
    () => hats.find((hat) => hat.id === selectedHatId) || hats[0] || null,
    [hats, selectedHatId],
  );

  return (
    <SectionContainer
      className="rounded-md bg-primary-bg"
      title="Hat budgets"
      subTitle="Review per-hat cost structure and material expenses."
      innerLayout="mt-5 grid gap-4 xl:grid-cols-2"
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      onLoadMore={loadMore}
    >
      <div className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex min-h-52 items-center justify-center text-sm font-bold uppercase text-secondary-text">
            Loading budgets...
          </div>
        ) : hats.length ? (
          hats.map((hat) => (
            <HatCard
              key={hat.id}
              hat={hat}
              active={hat.id === selectedHat?.id}
              onClick={() => setSelectedHatId(hat.id)}
            />
          ))
        ) : (
          <div className="flex min-h-52 items-center justify-center border border-chino text-sm font-bold uppercase text-secondary-text">
            No hats found.
          </div>
        )}
        {error && <p className="text-sm font-bold text-crimson">{error}</p>}
      </div>

      <BudgetDetail hat={selectedHat} />
    </SectionContainer>
  );
}

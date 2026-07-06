"use client";

import { useCallback } from "react";
import Image from "next/image";
import {
  FiArchive,
  FiBox,
  FiDollarSign,
  FiFileText,
  FiHeart,
  FiLayers,
  FiPackage,
  FiPercent,
  FiShoppingBag,
  FiTag,
  FiTrendingUp,
} from "react-icons/fi";
import CardContainer from "@/app/[locale]/components/containers/CardContainer";
import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import BorderSvg from "@/app/[locale]/components/elements/BorderSvg";
import usePagination from "@/app/[locale]/lib/hooks/usePagination";
import { capitalizeFirst } from "@/app/[locale]/lib/utils/helpers";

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

const formatPercent = (value) =>
  `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(value)}%`;

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.sm || image.md || image.lg || "";
};

const getBudgetTotal = (budget) => {
  const materials = Array.isArray(budget?.materials) ? budget.materials : [];
  const materialTotal = materials.reduce(
    (sum, item) =>
      sum + numberValue(item.unit_cost) + numberValue(item.weight_cost),
    0,
  );

  return {
    materialTotal,
    total:
      numberValue(budget?.base_hat_cost) +
      numberValue(budget?.base_hat_weight_cost) +
      numberValue(budget?.bag_cost) +
      numberValue(budget?.bag_sticker_cost) +
      materialTotal,
  };
};

const HatImage = ({ imageSrc, name }) => (
  <div className="relative min-h-56 overflow-hidden rounded-sm bg-primary-bg text-gold/70 shadow-[0_18px_34px_rgba(0,0,0,0.25)] lg:h-full">
    {imageSrc ? (
      <Image
        src={imageSrc}
        alt={name || ""}
        fill
        sizes="(min-width: 1024px) 180px, 100vw"
        className="object-cover"
      />
    ) : (
      <div className="flex h-full min-h-56 items-center justify-center">
        <FiPackage aria-hidden="true" className="size-10" />
      </div>
    )}
  </div>
);

const SummaryMetric = ({ icon: Icon, label, value, highlight = false }) => (
  <div className="flex items-center justify-between gap-3 border-b border-gold/15 py-1 last:border-b-0 ">
    <div className="flex items-center gap-2 text-[11px] font-black uppercase text-cream/75">
      <Icon aria-hidden="true" className="size-4 text-cream/55" />
      {label}
    </div>
    <span
      className={`text-md font-black ${highlight ? "text-cream" : "text-gold"}`}
    >
      {value}
    </span>
  </div>
);

const Panel = ({ icon: Icon, title, children, className = "" }) => (
  <section className={`relative rounded-md p-4 ${className}`}>
    {/* <BorderSvg color="gold" radius={6} strokeWidth={1} /> */}
    <div className="relative z-10">
      <header className="flex items-center gap-2 text-xs font-black uppercase text-cream/80">
        <Icon aria-hidden="true" className="size-4 text-gold" />
        {title}
      </header>
      {children}
    </div>
  </section>
);

const BreakdownRow = ({ icon: Icon, label, detail, value, maxValue }) => {
  const percent = Math.max(
    8,
    Math.min(100, maxValue ? (numberValue(value) / maxValue) * 100 : 8),
  );

  return (
    <div className="grid items-center gap-1 py-1 text-sm last:border-b-0 md:grid-cols-[2.2rem_1fr_0.8fr_1fr]">
      <span className="flex size-5 items-center justify-center rounded-xs border border-gold/25 bg-gold/5 text-gold">
        <Icon aria-hidden="true" className="size-3" />
      </span>
      <span className="font-bold text-cream text-xs">{label}</span>
      <span className="font-bold text-cream/85">{detail || "-"}</span>
      <span className="min-w-0">
        <span className="block font-black text-gold text-[10px]">
          {formatHatPrice(value)}
        </span>
        <span className="block h-2 overflow-hidden rounded-full bg-black/20">
          <span
            className="block h-full rounded-full bg-linear-to-r from-gold to-cream shadow-[0_0_14px_rgba(252,185,19,0.45)]"
            style={{ width: `${percent}%` }}
          />
        </span>
      </span>
    </div>
  );
};

const MaterialsPanel = ({ materials, total }) => (
  <Panel icon={FiBox} title="Materials">
    {materials.length ? (
      <div className="space-y-2 mt-2">
        {materials.map((material, index) => {
          const materialTotal =
            numberValue(material.unit_cost) + numberValue(material.weight_cost);

          return (
            <div
              key={`${material.name}-${index}`}
              className="flex items-center justify-between border-b border-gold/15 text-sm font-bold text-cream last:border-b-0 last:pb-0"
            >
              <span className="truncate">{capitalizeFirst(material.name)}</span>
              <span className="text-md font-black text-gold">
                {formatHatPrice(materialTotal)}
              </span>
            </div>
          );
        })}
        <div className="flex items-center justify-between text-xs font-black uppercase text-gold">
          Total materials
          <span className="text-md">{formatHatPrice(total)}</span>
        </div>
      </div>
    ) : (
      <p className="text-sm font-bold text-cream/70">No material costs.</p>
    )}
  </Panel>
);

const HatBudgetCard = ({ hat }) => {
  const budget = hat?.budget;
  const materials = Array.isArray(budget?.materials) ? budget.materials : [];
  const imageSrc = getImageSrc(hat?.image);
  const retailPrice = numberValue(hat?.price);
  const { materialTotal, total } = getBudgetTotal(budget);
  const profit = retailPrice - total;
  const margin = retailPrice ? (profit / retailPrice) * 100 : 0;
  const maxRowValue = Math.max(total, retailPrice, 1);

  if (!budget) {
    return (
      <CardContainer contentClassName="grid gap-4 md:grid-cols-[10rem_1fr]">
        <HatImage imageSrc={imageSrc} name={hat?.name} />
        <div className="flex min-h-52 flex-col justify-center">
          <h3 className="text-2xl font-black leading-tight text-gold">
            {hat?.name || "Untitled hat"}
          </h3>
          <p className="mt-3 rounded-sm border border-gold/20 bg-black/10 p-4 text-sm font-bold text-cream/75">
            No budget has been created for this hat yet.
          </p>
        </div>
      </CardContainer>
    );
  }

  const breakdown = [
    {
      icon: FiArchive,
      label: "Base Hat",
      detail: "-",
      value: budget.base_hat_cost,
    },
    {
      icon: FiPackage,
      label: "Weight Cost",
      detail: "-",
      value: budget.base_hat_weight_cost,
    },
    {
      icon: FiShoppingBag,
      label: "Bag Size",
      detail: budget.bag_size || "-",
      value: budget.bag_cost,
    },
    {
      icon: FiBox,
      label: "Sticker",
      detail: "-",
      value: budget.bag_sticker_cost,
    },
    {
      icon: FiLayers,
      label: "Materials",
      detail: `${materials.length} ${materials.length === 1 ? "item" : "items"}`,
      value: materialTotal,
    },
  ];

  return (
    <CardContainer contentClassName="grid gap-3 lg:grid-cols-[10.5rem_minmax(11rem,0.55fr)_minmax(24rem,1.25fr)_minmax(15rem,0.75fr)]">
      <HatImage imageSrc={imageSrc} name={hat?.name} />

      <aside className="flex min-w-0 flex-col justify-between gap-5 ">
        <div>
          <h3 className="text-xl font-black leading-tight text-cream">
            {hat?.name || "Untitled hat"}
          </h3>
          <div className="my-2 flex items-center gap-2 text-gold/65">
            <span className="h-px flex-1 bg-gold/25" />
            <FiHeart aria-hidden="true" className="size-4" />
            <span className="h-px flex-1 bg-gold/25" />
          </div>
        </div>

        <div>
          <SummaryMetric
            icon={FiTag}
            label="Retail price"
            value={formatHatPrice(retailPrice)}
          />
          <SummaryMetric
            icon={FiFileText}
            label="Total cost"
            value={formatHatPrice(total)}
          />
          <SummaryMetric
            icon={FiTrendingUp}
            label="Profit"
            value={formatHatPrice(profit)}
            highlight
          />
          <SummaryMetric
            icon={FiPercent}
            label="Margin"
            value={formatPercent(margin)}
            highlight
          />
        </div>
      </aside>

      <Panel icon={FiDollarSign} title="Cost breakdown">
        <div className="grid grid-cols-[2.2rem_1fr_0.8fr_1fr] my-2 text-[11px] font-black uppercase text-chino/60">
          <span />
          <span>Item</span>
          <span>Details</span>
          <span>Cost (USD)</span>
        </div>
        {breakdown.map((item) => (
          <BreakdownRow key={item.label} {...item} maxValue={maxRowValue} />
        ))}
      </Panel>

      <div className="grid gap-3">
        <MaterialsPanel materials={materials} total={materialTotal} />
        <Panel icon={FiFileText} title="Note">
          <p className="whitespace-pre-wrap text-[10px] italic leading-6 text-cream/80">
            {budget.notes || "No notes for this budget."}
          </p>
        </Panel>
      </div>
    </CardContainer>
  );
};

export default function HatBudget({ initialPage }) {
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
  const stateProps = {
    title: "Hat budgets",
    subTitle: "Review per-hat cost structure and material expenses.",
    variant: "adminPanel",
  };

  if (isLoading) {
    return (
      <EmptyData
        {...stateProps}
        isLoading
        loadingMessage="Loading budgets..."
      />
    );
  }

  if (!hats.length) {
    return (
      <EmptyData {...stateProps} message="No hats found.">
        {error && <p className="text-sm font-bold text-crimson">{error}</p>}
      </EmptyData>
    );
  }

  return (
    <SectionContainer
      className="rounded-md bg-primary-bg"
      title="Hat budgets"
      subTitle="Review per-hat cost structure and material expenses."
      innerLayout="mt-5 flex flex-col gap-5"
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      onLoadMore={loadMore}
    >
      {hats.map((hat) => (
        <HatBudgetCard key={hat.id} hat={hat} />
      ))}

      {error && <p className="text-sm font-bold text-crimson">{error}</p>}
    </SectionContainer>
  );
}

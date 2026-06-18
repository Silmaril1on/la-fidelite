"use client";

import Image from "next/image";
import { FiEdit3, FiPackage, FiSliders } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.sm || image.md || image.lg || "";
};

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(Number(price)));
};

export default function HatCard({
  hat,
  active = false,
  className = "",
  editHref,
  onBudgetClick,
  onClick,
}) {
  const imageSrc = getImageSrc(hat?.image);
  const isInteractive = Boolean(onClick);

  return (
    <article
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(event) => {
        if (!isInteractive || (event.key !== "Enter" && event.key !== " ")) {
          return;
        }

        event.preventDefault();
        onClick?.(event);
      }}
      className={`grid grid-cols-[6rem_1fr] gap-4 rounded-md border bg-chino/80 p-3 text-primary-text transition ${
        active
          ? "border-gold shadow-[0_0_0_1px_rgba(255,185,64,0.35)]"
          : "border-chino hover:border-gold/70"
      } ${isInteractive ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="relative h-24 w-24 overflow-hidden rounded-sm bg-primary-bg text-gold/70">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={hat?.name || ""}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <FiPackage aria-hidden="true" className="size-8" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-black text-gold">
            {hat?.name || "Untitled hat"}
          </h3>
          <p className="text-sm font-black text-primary-text">
            {formatPrice(hat?.price)}
          </p>
        </div>

        {(editHref || onBudgetClick) && (
          <div className="flex flex-wrap gap-2">
            {editHref && (
              <Button
                text="Edit"
                icon={<FiEdit3 aria-hidden="true" />}
                size="sm"
                href={editHref}
                onClick={(event) => event.stopPropagation()}
              />
            )}
            {onBudgetClick && (
              <Button
                text="Create budget"
                icon={<FiSliders aria-hidden="true" />}
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  onBudgetClick(hat);
                }}
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
}

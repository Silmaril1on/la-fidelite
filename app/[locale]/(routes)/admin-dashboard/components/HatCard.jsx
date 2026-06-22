"use client";

import Image from "next/image";
import { FiEdit3, FiPackage, FiSliders } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import { Link } from "@/app/i18n/navigation";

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
  const profileHref = hat?.slug ? `/${hat.slug}` : null;
  const isInteractive = Boolean(onClick);
  const LinkWrapper = profileHref && !isInteractive ? Link : "div";
  const linkProps = profileHref && !isInteractive ? { href: profileHref } : {};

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
      className={`grid grid-cols-[6rem_1fr] gap-3 rounded-md bg-chino/60 p-3 ${isInteractive ? "cursor-pointer" : ""} ${className}`}
    >
      <LinkWrapper
        {...linkProps}
        className="relative h-24 w-24 overflow-hidden rounded-sm bg-primary-bg text-gold/70 shadow-xl"
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={hat?.name || ""}
            fill
            sizes="96px"
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <FiPackage aria-hidden="true" className="size-8" />
          </div>
        )}
      </LinkWrapper>

      <div className="flex min-w-0 flex-col justify-between gap-2 ">
        <div className="min-w-0">
          <LinkWrapper
            {...linkProps}
            className="block min-w-0 text-cream hover:text-gold"
          >
            <h3 className="truncate text-base font-black">
              {hat?.name || "Untitled hat"}
            </h3>
          </LinkWrapper>
          <p className="text-sm font-black text-primary-bg/80">
            {formatPrice(hat?.price)}
          </p>
          {hat?.count !== undefined && (
            <div className="text-cream text-xs space-x-1">
              <span>In Stock:</span>
              <b>{hat.count}</b>
            </div>
          )}
        </div>

        {(editHref || onBudgetClick) && (
          <div className="flex flex-wrap gap-2">
            {editHref && (
              <Button
                text="Edit"
                size="sm"
                href={editHref}
                onClick={(event) => event.stopPropagation()}
              />
            )}
            {onBudgetClick && (
              <Button
                text="Budget"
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

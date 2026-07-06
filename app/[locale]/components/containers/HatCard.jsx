"use client";

import Image from "next/image";
import { FiMinus, FiPackage, FiPlus } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import { Link } from "@/app/i18n/navigation";
import { formatPrice } from "@/app/[locale]/lib/utils/helpers";

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.sm || image.md || image.lg || "";
};

export default function HatCard({
  hat,
  variant = "admin",
  className = "",
  editHref,
  isOrdering = false,
  isUpdating = false,
  onBudgetClick,
  onClick,
  onOrderClick,
  onQuantityChange,
  quantity = 1,
  showOrderButton = true,
}) {
  const imageSrc = getImageSrc(hat?.image);
  const profileHref = hat?.slug ? `/${hat.slug}` : null;
  const isInteractive = Boolean(onClick);
  const isAdmin = variant === "admin";
  const isOrder = variant === "order";
  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const unitPrice = Number(hat?.price || 0);
  const subtotal = unitPrice * safeQuantity;
  const LinkWrapper = profileHref && !isInteractive ? Link : "div";
  const linkProps = profileHref && !isInteractive ? { href: profileHref } : {};
  const stopAction = (event) => event.stopPropagation();
  const changeQuantity = (event, nextQuantity) => {
    event.stopPropagation();
    onQuantityChange?.(Math.max(1, nextQuantity));
  };

  if (isOrder) {
    return (
      <article
        className={`grid gap-4 border-b border-chino/25 py-4 text-cream last:border-b-0 sm:grid-cols-[6rem_1fr_auto_auto] sm:items-center ${className}`}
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

        <div className="min-w-0">
          <LinkWrapper
            {...linkProps}
            className="block min-w-0 text-cream hover:text-gold duration-300"
          >
            <h3 className="text-lg font-black">
              {hat?.name || "Untitled hat"}
            </h3>
          </LinkWrapper>
          <p className="mt-1 text-sm font-black text-gold">
            {formatPrice(hat?.price)}
          </p>
          <p className="leading-none text-xs font-light text-chino">
            Quantity x {safeQuantity}
          </p>
        </div>

        <div
          className="inline-flex h-8 w-fit items-center overflow-hidden rounded-xs border border-gold/45 bg-primary-bg text-primary-text"
          onClick={stopAction}
        >
          <button
            type="button"
            aria-label={`Decrease ${hat?.name || "hat"} quantity`}
            disabled={isUpdating || safeQuantity <= 1}
            onClick={(event) => changeQuantity(event, safeQuantity - 1)}
            className="flex h-full w-8 items-center justify-center transition-colors hover:bg-chino/40 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FiMinus aria-hidden="true" className="size-3.5" />
          </button>
          <span className="flex h-full min-w-9 items-center justify-center border-x border-primary-text/20 px-2 text-xs font-black">
            {safeQuantity}
          </span>
          <button
            type="button"
            aria-label={`Increase ${hat?.name || "hat"} quantity`}
            disabled={isUpdating}
            onClick={(event) => changeQuantity(event, safeQuantity + 1)}
            className="flex h-full w-8 items-center justify-center transition-colors hover:bg-chino/40 disabled:cursor-wait disabled:opacity-70"
          >
            <FiPlus aria-hidden="true" className="size-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <p className="text-base font-black text-cream">
              {formatPrice(subtotal)}
            </p>
            <p className="text-[10px] font-light text-chino">
              {formatPrice(hat?.price)} EACH
            </p>
          </div>

          {showOrderButton && (
            <Button
              text="Order Hat"
              size="sm"
              loading={isOrdering}
              loadingText="Ordering"
              disabled={isUpdating}
              onClick={(event) => {
                event.stopPropagation();
                onOrderClick?.(hat);
              }}
            />
          )}
        </div>
      </article>
    );
  }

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
      className={`grid grid-cols-[6rem_1fr] gap-2 rounded-md bg-chino/60 p-2 ${isInteractive ? "cursor-pointer" : ""} ${className}`}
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

        {isAdmin && (editHref || onBudgetClick) && (
          <div className="flex flex-wrap gap-2">
            {editHref && (
              <Button
                text="Edit"
                size="sm"
                href={editHref}
                onClick={stopAction}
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

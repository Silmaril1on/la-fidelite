"use client";

import Image from "next/image";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useSWR from "swr";
import { FaHeart, FaRegGem, FaRegHeart } from "react-icons/fa";
import {
  FiFeather,
  FiLoader,
  FiPackage,
  FiShield,
  FiShoppingBag,
} from "react-icons/fi";
import {
  createFavoriteHat,
  deleteFavoriteHat,
  fetchFavoriteHatState,
} from "../../lib/services/favorites/favoriteHats";
import {
  createCartHat,
  fetchCartHatState,
} from "../../lib/services/cart-items/cartItems";
import { toastStateFromRedux } from "../../lib/features/toastSlice";
import {
  selectUserProfile,
  selectUserStatus,
} from "../../lib/features/userSlice";
import Button from "../buttons/Button";
import { Link } from "../../../i18n/navigation";

export const PRODUCT_CARD_VARIANTS = ["card-01"];

const detailIcons = [FiFeather, FiShield, FaRegGem, FiPackage];

const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.md || image.lg || image.sm || "";
};

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "$0.00";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(Number(price)));
};

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const Spinner = ({ className = "size-4" }) => (
  <FiLoader aria-hidden="true" className={`${className} animate-spin`} />
);

export const formatHatPrice = formatPrice;

const getSalePrice = (hat) => {
  const price = Number(hat?.price);
  const salePercent = Number(hat?.sale_perc);

  if (!hat?.sale || !price || !salePercent) return null;

  return price - (price * salePercent) / 100;
};

const PriceValue = ({ hat, className = "" }) => {
  const salePrice = getSalePrice(hat);

  return (
    <div className={`flex flex-wrap items-baseline gap-3 ${className}`}>
      <span className="text-xl font-black text-gold">
        {formatPrice(salePrice ?? hat?.price)}
      </span>
      {salePrice && (
        <span className="text-xs font-black text-chino/80 line-through">
          {formatPrice(hat?.price)}
        </span>
      )}
    </div>
  );
};

const HatProfileLink = ({ hat, children, className = "" }) => {
  if (!hat?.slug) return children;

  return (
    <Link href={`/${hat.slug}`} className={className}>
      {children}
    </Link>
  );
};

export const useProductCardActions = (hat, { enabled = true } = {}) => {
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);
  const userStatus = useSelector(selectUserStatus);
  const userId = profile?.id;
  const hatId = hat?.id;
  const title = hat?.name || "Untitled hat";
  const isAuthenticated = userStatus === "authenticated" && Boolean(userId);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const favoriteKey =
    enabled && isAuthenticated && hatId
      ? ["favorite-hat-state", userId, hatId]
      : null;
  const cartKey =
    enabled && isAuthenticated && hatId
      ? ["cart-hat-state", userId, hatId]
      : null;
  const {
    data: favoriteState,
    isLoading: isFavoriteStateLoading,
    mutate: mutateFavoriteState,
  } = useSWR(favoriteKey, () => fetchFavoriteHatState(hatId), {
    dedupingInterval: 60000,
    keepPreviousData: true,
    revalidateOnFocus: false,
    revalidateIfStale: false,
  });
  const { data: cartState, mutate: mutateCartState } = useSWR(
    cartKey,
    () => fetchCartHatState(hatId),
    {
      dedupingInterval: 60000,
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateIfStale: false,
    },
  );
  const isFavorite = Boolean(favoriteState?.isFavorite);
  const cartItem = cartState?.cartItem ?? null;

  const showAuthRequiredToast = () => {
    dispatch(
      toastStateFromRedux({
        type: "error",
        msg: "Please sign in to use favorites and cart.",
      }),
    );
  };

  const handleFavoriteClick = async () => {
    if (!hatId) return;

    if (!isAuthenticated) {
      showAuthRequiredToast();
      return;
    }

    const nextIsFavorite = !isFavorite;

    setIsFavoriteLoading(true);

    try {
      await mutateFavoriteState(
        async () =>
          nextIsFavorite ? createFavoriteHat(hatId) : deleteFavoriteHat(hatId),
        {
          optimisticData: {
            favorite: nextIsFavorite ? (favoriteState?.favorite ?? null) : null,
            isFavorite: nextIsFavorite,
          },
          rollbackOnError: true,
          revalidate: false,
        },
      );
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: getErrorMessage(error),
        }),
      );
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!hatId) return;

    if (!isAuthenticated) {
      showAuthRequiredToast();
      return;
    }

    setIsCartLoading(true);

    try {
      await mutateCartState(() => createCartHat(hatId, 1), {
        optimisticData: {
          cartItem: {
            ...cartItem,
            quantity: Number(cartItem?.quantity ?? 0) + 1,
          },
          quantity: Number(cartItem?.quantity ?? 0) + 1,
        },
        rollbackOnError: true,
        revalidate: false,
      });
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: `${title} added to cart.`,
        }),
      );
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: getErrorMessage(error),
        }),
      );
    } finally {
      setIsCartLoading(false);
    }
  };

  return {
    handleAddToCart,
    handleFavoriteClick,
    isCartLoading,
    isFavorite,
    isFavoriteLoading: isFavoriteLoading || isFavoriteStateLoading,
  };
};

const ProductImage = ({
  hat,
  className = "relative aspect-4/4 rounded-t-lg overflow-hidden",
  sizes = "(min-width: 1280px) 360px, (min-width: 768px) 48vw, 92vw",
}) => {
  const imageSrc = getImageSrc(hat?.image);

  return (
    <div className={className}>
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={hat?.name || ""}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          priority
        />
      ) : (
        <div className="flex h-full items-center justify-center text-gold/70">
          <FiPackage aria-hidden="true" className="size-12" />
        </div>
      )}
    </div>
  );
};

export const FavoriteButton = ({
  isFavorite,
  isLoading,
  onClick,
  className = "absolute right-1 top-1 z-10",
}) => (
  <button
    type="button"
    aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    aria-pressed={isFavorite}
    disabled={isLoading}
    onClick={onClick}
    className={`${className} flex size-8 cursor-pointer items-center justify-center rounded-md border border-gold/80 bg-[#261D14]/45 text-primary-text shadow-lg backdrop-blur transition hover:bg-gold hover:text-black disabled:cursor-wait disabled:opacity-80`}
  >
    {isLoading ? (
      <Spinner />
    ) : isFavorite ? (
      <FaHeart aria-hidden="true" className="size-4" />
    ) : (
      <FaRegHeart aria-hidden="true" className="size-4" />
    )}
  </button>
);

const StatusBadges = ({ hat }) => {
  const badges = [
    hat?.new_collection ? "New Collection" : null,
    hat?.best_selling ? "Best Selling" : null,
  ].filter(Boolean);

  if (!badges.length) return null;

  return (
    <div className="absolute left-1 top-1 z-10 flex flex-col gap-1">
      {badges.map((badge) => (
        <span
          key={badge}
          className="flex items-center justify-center rounded-full px-2 py-1 border border-gold/80 bg-black/40 text-center text-[9px] font-black uppercase leading-none tracking-wide text-gold backdrop-blur"
        >
          {badge}
        </span>
      ))}
    </div>
  );
};

const SaleBadge = ({ hat }) => {
  if (!hat?.sale) return null;

  return (
    <span className="absolute bottom-1 right-1 z-10 flex size-10 flex-col items-center justify-center rounded-md border border-primary-text/80 bg-black/40 text-center text-secondary-text backdrop-blur">
      <span className="text-[10px] font-black leading-none">
        {hat.sale_perc ? `-${hat.sale_perc}%` : "Sale"}
      </span>
      <span className="text-[7px] font-black uppercase leading-none tracking-wide">
        {hat.sale_perc ? "Off" : "Now"}
      </span>
    </span>
  );
};

const SectionLabel = ({ children, variant }) => (
  <div
    className={`flex items-center gap-4 ${variant === "horizontal" ? "justify-start" : "justify-center"}`}
  >
    <span className="text-[10px] font-black uppercase tracking-[0.12em] text-gold">
      {children}
    </span>
  </div>
);

const QualityValues = ({ values, variant }) => {
  const items = list(values);

  if (!items.length) return null;

  return (
    <div
      className={`flex gap-2 ${variant === "horizontal" ? "justify-start items-start" : "justify-center"}`}
    >
      {items.map((item) => (
        <span
          key={item}
          className="rounded-full border border-gold/40 px-2 py-0.5 text-[10px] font-black uppercase text-gold"
        >
          {item}
        </span>
      ))}
    </div>
  );
};

const DetailValues = ({ values }) => {
  const items = list(values).slice(0, 3);

  if (!items.length) return null;

  return (
    <div className="grid grid-cols-3 gap-3 my-1 text-center text-cream/85">
      {items.map((item, index) => {
        const Icon = detailIcons[index % detailIcons.length];

        return (
          <div
            key={`${item}-${index}`}
            className="flex flex-col items-center gap-1"
          >
            <span className="flex size-8 items-center justify-center rounded-full border border-gold/25 text-gold shadow-[0_0_24px_rgba(220,169,89,0.08)]">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <span className="text-[10px] capitalize leading-tight">{item}</span>
          </div>
        );
      })}
    </div>
  );
};

const ColorValues = ({ colors }) => {
  const items = list(colors);

  if (!items.length) return null;

  return (
    <div className="flex items-center gap-3 my-2">
      <span className="h-px flex-1 bg-linear-to-r from-transparent via-gold/60 to-gold/80" />

      <div className="flex shrink-0 items-center justify-center gap-2">
        {items.map((color, index) => (
          <span
            key={`${color}-${index}`}
            aria-label={color}
            className="size-4 rounded-full border border-gold"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      <span className="h-px flex-1 bg-linear-to-l from-transparent via-gold/60 to-gold/80" />
    </div>
  );
};

export default function ProductCard({
  hat,
  variant,
  horizontal = false,
  className = "",
}) {
  if (horizontal || variant === "horizontal") {
    return (
      <HorizontalProductCard
        variant={variant}
        hat={hat}
        className={className}
      />
    );
  }

  return <VerticalProductCard hat={hat} className={className} />;
}

function VerticalProductCard({ hat, className = "" }) {
  const title = hat?.name || "Untitled hat";
  const categoryLabel = list(hat?.category)[0] || "Premium Hat";
  const {
    handleAddToCart,
    handleFavoriteClick,
    isCartLoading,
    isFavorite,
    isFavoriteLoading,
  } = useProductCardActions(hat);

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-yellow-600 bg-[#261D14] p-1 shadow-2xl ${className}`}
    >
      <div className="relative">
        <HatProfileLink hat={hat} className="block">
          <ProductImage hat={hat} />
        </HatProfileLink>
        <StatusBadges hat={hat} />
        <FavoriteButton
          isFavorite={isFavorite}
          isLoading={isFavoriteLoading}
          onClick={handleFavoriteClick}
        />
        <SaleBadge hat={hat} />
      </div>
      <div className="flex flex-col gap-1 px-1 pb-1 pt-2 text-center">
        <SectionLabel>{categoryLabel}</SectionLabel>
        <h3 className=" text-2xl font-black leading-tight text-cream">
          {title}
        </h3>
        <QualityValues values={hat?.quality} />
        <DetailValues values={hat?.details} />
        <ColorValues colors={hat?.color} />
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="flex items-center rounded-sm border border-gold/35 px-4 text-left text-xl font-black text-gold">
            <PriceValue hat={hat} />
          </div>
          <Button
            text="Add to cart"
            icon={<FiShoppingBag aria-hidden="true" className="size-4" />}
            variant="gradient"
            size="sm"
            onClick={handleAddToCart}
            loading={isCartLoading}
            className="rounded-sm px-2 text-xs font-black"
          />
        </div>
      </div>
    </article>
  );
}

export function HorizontalProductCard({ hat, className = "", variant }) {
  const title = hat?.name || "Untitled hat";
  const categoryLabel = list(hat?.category)[0] || "Summer model";
  const {
    handleAddToCart,
    handleFavoriteClick,
    isCartLoading,
    isFavorite,
    isFavoriteLoading,
  } = useProductCardActions(hat);

  return (
    <article
      className={`group grid overflow-hidden rounded-xl border border-yellow-600 bg-[#261D14] p-1 shadow-2xl transition-colors lg:grid-cols-[2.5fr_2.5fr_1.5fr]   ${className}`}
    >
      <div className="relative">
        <HatProfileLink hat={hat} className="block h-full">
          <ProductImage
            hat={hat}
            className="relative h-full min-h-32 overflow-hidden rounded-l-lg"
          />
        </HatProfileLink>
        <StatusBadges hat={hat} />
        <SaleBadge hat={hat} />
      </div>

      <div className="flex flex-col justify-start gap-2 px-4 py-4">
        <SectionLabel variant={variant}>{categoryLabel}</SectionLabel>
        <h3 className="text-xl font-black leading-tight text-cream">{title}</h3>
        <QualityValues variant={variant} values={hat?.quality} />
        <ColorValues colors={hat?.color} />
        <DetailValues values={hat?.details} />
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-gold/25 p-2 lg:border-l lg:border-t-0">
        <div className="flex items-center justify-between gap-3">
          <PriceValue hat={hat} />
          <FavoriteButton
            isFavorite={isFavorite}
            isLoading={isFavoriteLoading}
            onClick={handleFavoriteClick}
            className="static shrink-0"
          />
        </div>
        <Button
          text="Add to cart"
          icon={<FiShoppingBag aria-hidden="true" className="size-4" />}
          variant="gradient"
          size="sm"
          onClick={handleAddToCart}
          loading={isCartLoading}
          className="rounded-sm px-4 py-2 text-xs font-black"
        />
      </div>
    </article>
  );
}

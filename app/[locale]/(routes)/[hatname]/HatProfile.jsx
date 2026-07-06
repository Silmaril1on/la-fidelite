"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  FiCheckCircle,
  FiFeather,
  FiMinus,
  FiMessageSquare,
  FiPackage,
  FiPlus,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiZap,
} from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import BorderSvg from "@/app/[locale]/components/elements/BorderSvg";
import {
  FavoriteButton,
  useProductCardActions,
} from "@/app/[locale]/components/containers/ProductCard";
import Motion from "../../components/motions/Motion";
import HatFeedbacks from "./HatFeedbacks";
import ReviewHatModal from "./ReviewHatModal";

const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.lg || image.md || image.sm || "";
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

const getSalePrice = (hat) => {
  const price = Number(hat?.price);
  const salePercent = Number(hat?.sale_perc);

  if (!hat?.sale || !price || !salePercent) return null;

  return price - (price * salePercent) / 100;
};

const GalleryImage = ({ image, name, priority = false }) => {
  const imageSrc = getImageSrc(image);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-md bg-primary-bg text-gold/70">
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={name || ""}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 54vw, 92vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <FiPackage aria-hidden="true" className="size-14" />
        </div>
      )}
    </div>
  );
};

const DetailPill = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-chocolate/20 px-3 py-1 text-[0.68rem] font-black uppercase text-gold shadow-[inset_0_1px_0_rgba(252,245,223,0.08)]">
    <Icon aria-hidden="true" className="size-4" />
    {children}
  </span>
);

const MaterialPill = ({ children }) => (
  <span className="inline-flex items-center gap-2 rounded-full  px-3 py-1.5 text-[0.68rem] font-black uppercase text-cream shadow-[-2px_-2px_10px_rgba(255,235,205,0.25),2px_2px_10px_rgba(45,20,5,1)]">
    <FiFeather aria-hidden="true" className="size-3.5 text-gold" />
    {children}
  </span>
);

export default function HatProfile({ hat }) {
  const gallery = useMemo(() => {
    const images = [hat?.image, ...list(hat?.gallery)].filter(Boolean);

    return images.length ? images : [null];
  }, [hat]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = gallery[activeIndex] || gallery[0];
  const title = hat?.name || "Untitled hat";
  const salePrice = getSalePrice(hat);
  const categories = list(hat?.category);
  const quality = list(hat?.quality);
  const details = list(hat?.details);
  const colors = list(hat?.color);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRefresh, setReviewRefresh] = useState(0);
  const {
    handleAddToCart,
    handleFavoriteClick,
    isCartLoading,
    isFavorite,
    isFavoriteLoading,
  } = useProductCardActions(hat);

  return (
    <section className="relative space-y-5  flex flex-col grow overflow-hidden bg-[radial-gradient(circle_at_26%_16%,rgba(252,185,19,0.28),transparent_25%),linear-gradient(135deg,#120b03_0%,#6b4114_45%,#1d1005_100%)] p-5 ">
      <div className="relative z-10 w-full lg:w-[90%] mx-auto h-full space-y-6">
        <div className="grid lg:grid-cols-2 gap-5 ">
          <ImageSide
            activeImage={activeImage}
            activeIndex={activeIndex}
            gallery={gallery}
            setActiveIndex={setActiveIndex}
            title={title}
          />
          <DetailsSide
            categories={categories}
            colors={colors}
            details={details}
            hat={hat}
            quality={quality}
            salePrice={salePrice}
            title={title}
            onReviewClick={() => setIsReviewOpen(true)}
            onAddToCart={handleAddToCart}
            isCartLoading={isCartLoading}
            favoriteButton={
              <FavoriteButton
                isFavorite={isFavorite}
                isLoading={isFavoriteLoading}
                onClick={handleFavoriteClick}
                className="static shrink-0"
              />
            }
          />
        </div>
        <FeaturesSection />
      </div>
      <HatFeedbacks
        hatId={hat?.id}
        refreshSignal={reviewRefresh}
        onReviewClick={() => setIsReviewOpen(true)}
      />
      <ReviewHatModal
        hatId={hat?.id}
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onSaved={() => setReviewRefresh((value) => value + 1)}
      />
    </section>
  );
}

const ImageSide = ({
  activeImage,
  activeIndex,
  gallery,
  setActiveIndex,
  title,
}) => {
  return (
    <Motion animation="fade" className="relative rounded-md overflow-hidden">
      <Motion
        animation="left"
        delay={1.3}
        className="flex flex-col justify-center gap-7 p-4 backdrop-blur-xl bg-black/10 rounded-md absolute left-5 z-20 w-24 top-1/2 -translate-y-1/2"
      >
        {gallery.slice(0, 4).map((image, index) => (
          <button
            key={`${getImageSrc(image)}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`relative aspect-square shadow-[0px_0px_15px_rgba(0,0,0,0.7)] overflow-hidden rounded-md transition ${
              index === activeIndex ? "scale-115" : ""
            }`}
            aria-label={`Show ${title} image ${index + 1}`}
          >
            <GalleryImage image={image} name={title} />
          </button>
        ))}
      </Motion>
      <GalleryImage image={activeImage} name={title} priority />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_44%_24%,transparent_0%,rgba(36,20,5,0.06)_48%,rgba(36,20,5,0.64)_100%)]" />
      <Motion
        animation="scale"
        delay={1.6}
        className="absolute right-5 top-5 hidden size-28 place-items-center rounded-full border border-gold/45 bg-black/12 text-center text-gold backdrop-blur-sm sm:grid"
      >
        <span className="text-[0.66rem] font-black uppercase tracking-[0.24em]">
          La Fidelite
          <span className="mt-1 block text-xl leading-none">☼</span>
          Exclusive
        </span>
      </Motion>
    </Motion>
  );
};

const DetailsSide = ({
  categories,
  colors,
  details,
  hat,
  quality,
  salePrice,
  title,
  onReviewClick,
  onAddToCart,
  isCartLoading,
  favoriteButton,
}) => {
  return (
    <div className="relative flex min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-md bg-[radial-gradient(circle_at_26%_16%,rgba(252,185,19,0.28),transparent_25%),linear-gradient(135deg,#120b03_0%,#6b4114_45%,#1d1005_100%)] p-5 shadow-[0_22px_55px_rgba(0,0,0,0.22)] backdrop-blur-sm lg:p-6">
      <BorderSvg radius={8} strokeWidth={1.1} fadeAt={38} />
      <div className="relative z-10 min-h-0 space-y-4 overflow-hidden">
        <div>
          {categories.length > 0 && (
            <p className="text-xs font-black uppercase text-center tracking-[0.22em] text-gold">
              {categories[0]}
            </p>
          )}
          <h1 className="mt-2 text-xl text-center leading-none text-cream lg:text-4xl font-bold">
            {title}
          </h1>
          {/* <div className="flex space-x-4 mt-3 justify-center items-center">
            <div className="w-2 h-2 bg-chino/40 rotate-48" />
            <div className="w-2 h-2 bg-chino/40 rotate-48" />
            <div className="w-2 h-2 bg-chino/40 rotate-48" />
          </div> */}
          <p className="mt-4 max-w-2xl text-sm text-cream/76 text-center">
            {hat?.description || "No description has been added yet."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-4xl font-black text-gold">
            {formatPrice(salePrice ?? hat?.price)}
          </span>
          {salePrice && (
            <span className="text-sm font-black text-cream/55 line-through">
              {formatPrice(hat?.price)}
            </span>
          )}
          {hat?.sale && (
            <span className="rounded-full font-black px-3 py-1 text-xs uppercase text-gold shadow-[-2px_-2px_10px_rgba(255,235,205,0.25),2px_2px_10px_rgba(45,20,5,1)]">
              {hat.sale_perc ? `${hat.sale_perc}% off` : "Sale"}
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative overflow-hidden rounded-md bg-chino/10 p-4">
            <p className="text-xs font-black uppercase text-cream/55">
              Availability
            </p>
            <p className="mt-1 flex items-center gap-2 text-lg font-black text-cream">
              <FiCheckCircle aria-hidden="true" className="size-5 text-green" />
              {Number(hat?.count || 0) > 0
                ? `${hat.count} in stock`
                : "Made to order"}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-md bg-chino/10 p-4">
            <p className="text-xs font-black uppercase text-cream/55">
              Edition
            </p>
            <p className="mt-1 flex items-center gap-2 text-lg font-black text-cream">
              <FiTag aria-hidden="true" className="size-5 text-gold" />
              {hat?.edition || "Core"}
            </p>
          </div>
          <div className=" grid gap-3">
            <button
              type="button"
              onClick={onReviewClick}
              className="relative overflow-hidden rounded-md bg-chino/10 px-4 py-2 text-left transition hover:bg-gold/15"
            >
              <p className="flex items-center gap-2 text-lg font-black text-cream">
                <FiMessageSquare
                  aria-hidden="true"
                  className="size-5 text-gold"
                />
                Review hat
              </p>
            </button>
            <button
              type="button"
              onClick={onReviewClick}
              className="relative overflow-hidden rounded-md bg-chino/10 px-4 py-2 text-left transition hover:bg-gold/15"
            >
              <p className="flex items-center gap-2 text-lg font-black text-cream">
                <FiMessageSquare
                  aria-hidden="true"
                  className="size-5 text-gold"
                />
                Rate Hat
              </p>
            </button>
          </div>
        </div>

        {(quality.length > 0 || details.length > 0) && (
          <div className="flex justify-center  flex-col  items-center gap-4 ">
            {quality.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quality.slice(0, 2).map((item) => (
                  <DetailPill key={item} icon={FiShield}>
                    {item}
                  </DetailPill>
                ))}
              </div>
            )}
            {details.length > 0 && (
              <div className="flex  gap-4">
                {details.slice(0, 3).map((item) => (
                  <MaterialPill key={item}>{item}</MaterialPill>
                ))}
              </div>
            )}
          </div>
        )}

        {colors.length > 0 && (
          <div>
            <div className="my-4 flex gap-4 items-center">
              <span className="h-px flex-1 bg-linear-to-r from-transparent via-gold/60 to-gold/80" />
              {colors.map((color, index) => (
                <span
                  key={`${color}-${index}`}
                  aria-label={color}
                  className="size-7 rounded-full border-2 border-gold shadow-lg"
                  style={{ backgroundColor: color }}
                />
              ))}
              <span className="h-px flex-1 bg-linear-to-l from-transparent via-gold/60 to-gold/80" />
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 mt-4 flex items-center space-x-4">
        <div className="grid grid-cols-2 w-full gap-3">
          <Button
            text="Add to cart"
            icon={<FiShoppingBag aria-hidden="true" />}
            variant="gradient"
            loading={isCartLoading}
            onClick={onAddToCart}
            className="w-full rounded-sm"
          />
          <Button
            text="Buy now"
            icon={<FiZap aria-hidden="true" />}
            variant="outline"
          />
        </div>
        {favoriteButton}
      </div>
    </div>
  );
};

const FeaturesSection = () => {
  const featureItems = [
    { icon: FiShield, title: "Handcrafted", text: "Made with love and care" },
    {
      icon: FiPackage,
      title: "Premium materials",
      text: "Finest quality guaranteed",
    },
    {
      icon: FiTruck,
      title: "Worldwide shipping",
      text: "Fast secure delivery",
    },
    {
      icon: FiCheckCircle,
      title: "Easy returns",
      text: "30 days return policy",
    },
  ];
  return (
    <div className="relative w-full lg:max-w-[80%] mx-auto hidden overflow-hidden rounded-md p-6 backdrop-blur-sm lg:block">
      {/* <BorderSvg radius={8} strokeWidth={1} fadeAt={32} /> */}
      <div className="relative z-10 grid grid-cols-4 gap-7">
        {featureItems.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="flex min-w-0 p-3 items-center gap-3 rounded-full shadow-[-4px_-4px_10px_rgba(255,235,205,0.15),4px_4px_10px_rgba(45,20,5,0.65)]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-black uppercase text-cream">
                {title}
              </span>
              <span className="block truncate text-xs text-cream/62">
                {text}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

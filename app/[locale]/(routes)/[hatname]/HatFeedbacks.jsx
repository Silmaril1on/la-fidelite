"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { FaStar } from "react-icons/fa";
import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import Spinner from "@/app/[locale]/components/elements/Spinner";
import { Swiper } from "@/app/[locale]/components/motions/Slider";
import { fetchHatReviews } from "@/app/[locale]/lib/services/hats/hatReviews";
import CardContainer from "../../components/containers/CardContainer";
import { capitalizeFirst } from "../../lib/utils/helpers";

const emptySummary = {
  averageRating: 0,
  total: 0,
  ratingCounts: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0 })),
  reviews: [],
};

const RatingStars = ({ value }) => (
  <div className="flex gap-1 text-gold">
    {[1, 2, 3, 4, 5].map((rating) => (
      <FaStar
        key={rating}
        aria-hidden="true"
        className={rating <= Math.round(value) ? "opacity-100" : "opacity-40"}
      />
    ))}
  </div>
);

export default function HatFeedbacks({
  hatId,
  refreshSignal = 0,
  onReviewClick,
}) {
  const [summary, setSummary] = useState(emptySummary);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImages, setSelectedImages] = useState(null);

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (isMounted) {
        setIsLoading(true);
      }
    });

    fetchHatReviews(hatId, { force: Boolean(refreshSignal) })
      .then((data) => {
        if (!isMounted) return;

        setSummary(data);
      })
      .catch(() => {
        if (isMounted) {
          setSummary(emptySummary);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [hatId, refreshSignal]);

  const reviews = summary.reviews || [];
  const ratingCounts = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count:
          summary.ratingCounts?.find((item) => item.rating === rating)
            ?.count || 0,
      })),
    [summary.ratingCounts],
  );
  const ratingCountTotal = ratingCounts.reduce(
    (total, item) => total + item.count,
    0,
  );
  const totalReviews = Math.max(summary.total, ratingCountTotal, 1);

  if (!isLoading && !reviews.length) {
    return (
      <EmptyData
        title="Rating & Reviews"
        subTitle="This product has no review yet."
        onClick={onReviewClick}
        buttonText="Be the first to review"
        buttonVariant="gradient"
      />
    );
  }

  return (
    <CardContainer
      className="relative z-10 mx-auto w-full lg:w-[90%] rounded-md p-5  shadow-2xl"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Rating & Reviews</h2>
        {isLoading && <Spinner label="Loading reviews" />}
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <div>
            <p className="text-7xl font-black leading-none">
              {summary.averageRating.toFixed(1).replace(".", ",")}
              <span className="ml-2 text-2xl font-bold text-chino">/5</span>
            </p>
            <p className="mt-3 text-sm text-cream">({summary.total} reviews)</p>
          </div>

          <div className="space-y-2">
            {ratingCounts.map((item) => {
              const width = `${(item.count / totalReviews) * 100}%`;

              return (
                <div
                  key={item.rating}
                  className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2 text-sm font-bold"
                >
                  <span className="flex items-center gap-1">
                    <FaStar aria-hidden="true" className="text-gold" />
                    {item.rating}
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-cream/30">
                    <span
                      className="block h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width,
                        background:
                          "linear-gradient(90deg, #fcb913 0%, #d99d00 100%)",
                      }}
                    />
                  </span>
                  <span className="text-right text-cream">{item.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <Swiper
            key={`${hatId}-${refreshSignal}`}
            items={reviews}
            getDotLabel={(index) => `Show review ${index + 1}`}
          >
            {({ item: activeReview }) => (
              <article className="min-h-54 rounded-xl border border-chocolate/10 m-3 bg-chino/20 p-5 shadow-[0px_0px_15px_rgba(0,0,0,0.2)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="relative size-10 overflow-hidden rounded-full">
                      {activeReview?.user?.avatar_sm ? (
                        <Image
                          src={activeReview.user.avatar_sm}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <div>
                      <p className="font-bold capitalize">
                        {activeReview?.user?.display_name}
                      </p>
                      <RatingStars value={activeReview?.rating} />
                    </div>
                  </div>
                  <time className="text-xs text-chino">
                    {activeReview?.created_at
                      ? new Date(activeReview.created_at).toLocaleDateString()
                      : ""}
                  </time>
                </div>

                {activeReview?.title && (
                  <h3 className="mt-4 font-bold">
                    {capitalizeFirst(activeReview.title)}
                  </h3>
                )}
                {activeReview?.content && (
                  <p className="mt-2 text-sm  text-chino">
                    {capitalizeFirst(activeReview.content)}
                  </p>
                )}

                {activeReview?.images?.length > 0 && (
                  <div className="mt-4 flex gap-2">
                    {activeReview.images.map((image, index) => (
                      <button
                        key={`${image.sm}-${index}`}
                        type="button"
                        onClick={() =>
                          setSelectedImages({
                            images: activeReview.images,
                            startIndex: index,
                          })
                        }
                        className="relative size-6 cursor-pointer overflow-hidden rounded-sm border border-chocolate/15"
                        aria-label="Open review image"
                      >
                        <Image
                          src={image.sm}
                          alt=""
                          fill
                          sizes="24px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            )}
          </Swiper>
        </div>
      </div>

      <ModalContainer
        isOpen={Boolean(selectedImages)}
        onClose={() => setSelectedImages(null)}
        maxWidth="max-w-3xl"
        title="Review image"
      >
        {selectedImages?.images?.length === 1 && (
          <div className="relative aspect-5/3 overflow-hidden rounded-md">
            <Image
              src={selectedImages.images[0].md}
              alt=""
              fill
              sizes="80vw"
              className="object-contain"
            />
          </div>
        )}
        {selectedImages?.images?.length > 1 && (
          <Swiper
            key={`${selectedImages.images[0]?.md}-${selectedImages.startIndex}`}
            items={selectedImages.images}
            defaultIndex={selectedImages.startIndex}
            getDotLabel={(index) => `Show review image ${index + 1}`}
          >
            {({ item }) => (
              <div className="relative aspect-5/3 overflow-hidden rounded-md">
                <Image
                  src={item.md}
                  alt=""
                  fill
                  sizes="80vw"
                  className="object-contain"
                />
              </div>
            )}
          </Swiper>
        )}
      </ModalContainer>
    </CardContainer>
  );
}

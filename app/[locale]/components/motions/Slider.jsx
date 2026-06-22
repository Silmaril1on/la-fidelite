"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const SWIPE_DISTANCE = 48;
const SWIPE_VELOCITY = 420;
const AUTO_SLIDE_INTERVAL = 8000;

const clampIndex = (index, count) => {
  if (!count) return 0;

  return ((index % count) + count) % count;
};

const getDirection = (nextIndex, currentIndex, count) => {
  if (!count || nextIndex === currentIndex) return 0;

  if (currentIndex === count - 1 && nextIndex === 0) return 1;
  if (currentIndex === 0 && nextIndex === count - 1) return -1;

  return nextIndex > currentIndex ? 1 : -1;
};

const variants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 44 : -44,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -44 : 44,
  }),
};

export function Swiper({
  items,
  count,
  activeIndex,
  defaultIndex = 0,
  onIndexChange,
  autoSlide = false,
  interval = AUTO_SLIDE_INTERVAL,
  children,
  className = "",
  slideClassName = "",
  dotsClassName = "",
  dotClassName = "",
  activeDotClassName = "",
  inactiveDotClassName = "",
  getDotLabel,
}) {
  const childSlides = useMemo(
    () =>
      typeof children === "function"
        ? []
        : Children.toArray(children).filter(isValidElement),
    [children],
  );
  const total = count ?? items?.length ?? childSlides.length;
  const [internalIndex, setInternalIndex] = useState(() =>
    clampIndex(defaultIndex, total),
  );
  const [direction, setDirection] = useState(1);
  const currentIndex = clampIndex(activeIndex ?? internalIndex, total);
  const currentItem = items?.[currentIndex];

  const setIndex = useCallback(
    (nextIndex) => {
      if (total <= 1) return;

      const resolvedIndex = clampIndex(nextIndex, total);

      setDirection(getDirection(resolvedIndex, currentIndex, total));

      if (activeIndex === undefined) {
        setInternalIndex(resolvedIndex);
      }

      onIndexChange?.(resolvedIndex);
    },
    [activeIndex, currentIndex, onIndexChange, total],
  );

  useEffect(() => {
    if (!autoSlide || total <= 1) return;

    const timeoutId = window.setTimeout(() => {
      setIndex(currentIndex + 1);
    }, interval);

    return () => window.clearTimeout(timeoutId);
  }, [autoSlide, currentIndex, interval, setIndex, total]);

  const handleDragEnd = (_, info) => {
    if (total <= 1) return;

    if (
      info.offset.x <= -SWIPE_DISTANCE ||
      info.velocity.x <= -SWIPE_VELOCITY
    ) {
      setIndex(currentIndex + 1);
    } else if (
      info.offset.x >= SWIPE_DISTANCE ||
      info.velocity.x >= SWIPE_VELOCITY
    ) {
      setIndex(currentIndex - 1);
    }
  };

  const slide =
    typeof children === "function"
      ? children({
          activeIndex: currentIndex,
          item: currentItem,
          goTo: setIndex,
          next: () => setIndex(currentIndex + 1),
          previous: () => setIndex(currentIndex - 1),
        })
      : childSlides[currentIndex];

  if (!total) return null;

  return (
    <div className={className}>
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.24, ease: "easeOut" }}
            drag={total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            onDragEnd={handleDragEnd}
            className={`touch-pan-y select-none ${total > 1 ? "cursor-grab active:cursor-grabbing" : ""} ${slideClassName}`}
          >
            {slide}
          </motion.div>
        </AnimatePresence>
      </div>

      {total > 1 && (
        <div className={`mt-4 flex justify-center gap-2 ${dotsClassName}`}>
          {Array.from({ length: total }, (_, index) => {
            const isActive = index === currentIndex;

            return (
              <button
                key={index}
                type="button"
                onClick={() => setIndex(index)}
                className={`size-2.5 rounded-full transition-all ${dotClassName} ${
                  isActive
                    ? activeDotClassName || "scale-125 bg-cream"
                    : inactiveDotClassName || "bg-cream/40 hover:bg-cream/60"
                }`}
                aria-label={getDotLabel?.(index) || `Show slide ${index + 1}`}
                aria-current={isActive ? "true" : undefined}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Slider({ variant, ...props }) {
  if (variant === "swiper") {
    return <Swiper {...props} />;
  }

  return null;
}

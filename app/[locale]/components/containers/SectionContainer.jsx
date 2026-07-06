"use client";
import React from "react";
import { motion } from "framer-motion";
import { capitalizeFirst } from "../../lib/utils/helpers";

const viewport = {
  once: true,
};

const sectionTitleMotion = {
  initial: { opacity: 0, y: -30 },
  whileInView: { opacity: 1, y: 0 },
  viewport,
  transition: {
    duration: 0.5,
    ease: "easeOut",
  },
};

const sectionSubTitleMotion = {
  initial: { opacity: 0, x: -40 },
  whileInView: { opacity: 1, x: 0 },
  viewport,
  transition: {
    duration: 0.5,
    delay: 0.3,
    ease: "easeOut",
  },
};

const SectionContainer = ({
  title,
  subTitle,
  children,
  className,
  innerLayout,
  hasMore = false,
  isLoadingMore = false,
  loadMoreText = "Load more",
  loadingMoreText = "Loading...",
  onLoadMore,
}) => {
  return (
    <div className={`${className} p-3 w-full flex flex-col`}>
      <div className="leading-none">
        <motion.h2
          {...sectionTitleMotion}
          className="text-2xl font-bold text-primary-text capitalize"
        >
          {title}
        </motion.h2>

        <motion.p
          {...sectionSubTitleMotion}
          className="text-secondary-text text-sm leading-none"
        >
          {capitalizeFirst(subTitle)}
        </motion.p>
      </div>
      <div className={innerLayout}>{children}</div>

      {hasMore && onLoadMore && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="inline-flex h-11 items-center justify-center bg-secondary-bg px-5 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate disabled:cursor-wait disabled:opacity-70"
          >
            {isLoadingMore ? loadingMoreText : loadMoreText}
          </button>
        </div>
      )}
    </div>
  );
};

export default SectionContainer;

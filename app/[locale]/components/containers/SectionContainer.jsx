"use client";
import React from "react";
import { motion } from "framer-motion";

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
  backgroundColor,
  innerLayout,
}) => {
  return (
    <div
      className={`${backgroundColor} p-3 lg:p-6 w-full min-h-screen flex flex-col`}
    >
      <div className="leading-none">
        <motion.h2
          {...sectionTitleMotion}
          className="text-2xl font-bold text-primary-text"
        >
          {title}
        </motion.h2>

        <motion.p
          {...sectionSubTitleMotion}
          className="text-secondary-text text-secondary"
        >
          {subTitle}
        </motion.p>
      </div>

      <div className={innerLayout}>{children}</div>
    </div>
  );
};

export default SectionContainer;

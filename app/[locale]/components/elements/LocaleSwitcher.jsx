"use client";

import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter } from "../../../i18n/navigation";
import { CountryFlags } from "./CountryFlags";

const languages = [
  { locale: "de", country: "Germany", label: "Deutschland" },
  { locale: "en", country: "United Kingdom", label: "English" },
  { locale: "ka", country: "Georgia", label: "Georgian" },
];

const dropdownVariants = {
  hidden: {
    opacity: 0,
    y: -12,
    transition: {
      duration: 0.125,
      ease: "easeIn",
      when: "afterChildren",
      staggerChildren: 0.04,
      staggerDirection: -1,
    },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.15,
      ease: "easeOut",
      delayChildren: 0.15,
      staggerChildren: 0.06,
    },
  },
};

const dropdownItemVariants = {
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.1,
      ease: "easeIn",
    },
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.125,
      ease: "easeOut",
    },
  },
};

export default function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activeLanguage =
    languages.find((language) => language.locale === locale) ?? languages[1];

  const changeLocale = (nextLocale) => {
    setIsOpen(false);

    startTransition(() => {
      router.replace({ pathname, params }, { locale: nextLocale });
    });
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={isPending}
        onClick={() => setIsOpen((current) => !current)}
        className="flex items-center gap-2 bg-secondary-bg p-2 text-sm font-semibold text-secondary-text duration-300 disabled:cursor-wait disabled:opacity-70"
      >
        <CountryFlags countryName={activeLanguage.country} />
        <span className="uppercase">{activeLanguage.locale}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="absolute left-0 top-9 z-20 w-48 bg-secondary-bg p-2"
          >
            {languages.map((language) => (
              <motion.button
                key={language.locale}
                type="button"
                role="menuitem"
                variants={dropdownItemVariants}
                onClick={() => changeLocale(language.locale)}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm font-bold text-cream duration-300 hover:text-white"
              >
                <CountryFlags countryName={language.country} />
                <span>{language.label}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

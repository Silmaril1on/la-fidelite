"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "../../../i18n/navigation";
import { toastStateFromRedux } from "../../lib/features/toastSlice";
import {
  clearUser,
  selectUserProfile,
  selectUserStatus,
} from "../../lib/features/userSlice";
import { logoutUser } from "../../lib/services/user/auth";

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

const baseLinks = [
  { href: "/dashboard/my-profile", label: "Profile" },
  { href: "/dashboard/orders", label: "Orders" },
  { href: "/favorites", label: "Favorites" },
];

export default function UserProfile() {
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);
  const status = useSelector(selectUserStatus);
  const [isOpen, setIsOpen] = useState(false);
  const isLoading = status === "idle" || status === "loading";

  const handleLogout = async () => {
    try {
      await logoutUser();
      setIsOpen(false);
      dispatch(clearUser());
      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: "You have been logged out.",
        }),
      );
    } catch (error) {
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: error.message,
        }),
      );
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="bg-secondary-bg px-4 py-2 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate"
        >
          {isLoading ? "..." : "Login"}
        </Link>
        <Link
          href="/register"
          className="bg-secondary-bg px-4 py-2 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate"
        >
          Register
        </Link>
      </div>
    );
  }

  const displayName = profile.display_name || profile.userName || profile.email;
  const avatarUrl = profile.image_url?.sm || profile.avatar_sm || null;
  const menuLinks = profile.is_admin
    ? [
        ...baseLinks,
        {
          href: "/admin-dashboard/analytics",
          label: "Dashboard",
        },
      ]
    : baseLinks;

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="user-profile-menu"
        onClick={() => setIsOpen((current) => !current)}
        className="flex items-center gap-3 bg-secondary-bg px-3 py-2 text-left text-secondary-text"
      >
        <span className="flex flex-col leading-none">
          <span className="text-[10px] font-bold text-end italic uppercase text-cream/80">
            Hi
          </span>
          <span className="max-w-28 truncate text-xs font-bold">
            {displayName}
          </span>
        </span>

        {avatarUrl && (
          <span className="relative size-7 overflow-hidden bg-primary-bg">
            <Image
              src={avatarUrl}
              alt={`${displayName} profile image`}
              fill
              sizes="28px"
              className="object-cover"
            />
          </span>
        )}

        <motion.span
          aria-hidden="true"
          className="flex size-4 items-center justify-center"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {isOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="user-profile-menu"
            role="menu"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="absolute right-0 top-11 z-20 w-48 bg-secondary-bg p-2"
          >
            {menuLinks.map((link) => (
              <motion.div key={link.href} variants={dropdownItemVariants}>
                <Link
                  href={link.href}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className="block w-full px-4 py-2 text-sm font-bold text-cream duration-300 hover:text-white"
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}

            <motion.div
              variants={dropdownItemVariants}
              className="mt-2 border-t border-cream/20 pt-2"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-sm font-bold text-cream duration-300 hover:text-white"
              >
                Logout
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

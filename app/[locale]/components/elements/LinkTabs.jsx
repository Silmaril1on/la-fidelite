"use client";

import Image from "next/image";
import { useState } from "react";
import {
  FiBarChart2,
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiGlobe,
  FiHeart,
  FiPackage,
  FiShoppingCart,
  FiShoppingBag,
  FiStar,
  FiUser,
  FiList,
} from "react-icons/fi";
import { Link, usePathname } from "../../../i18n/navigation";

const normalizePath = (path) => path.replace(/\/$/, "") || "/";

const iconMap = {
  analytics: FiBarChart2,
  budget: FiShoppingCart,
  create: FiEdit3,
  earth: FiGlobe,
  favorites: FiHeart,
  hats: FiPackage,
  cart: FiShoppingCart,
  orders: FiShoppingBag,
  profile: FiUser,
  venus: FiStar,
  task: FiList,
};

const TabIcon = ({ name }) => {
  const Icon = iconMap[name];

  if (!Icon) return null;

  return <Icon aria-hidden="true" className="size-4 shrink-0" />;
};

const getActiveLinkId = (links, pathname) =>
  links.find((link) => {
    const href = normalizePath(link.href);

    return pathname === href || pathname.startsWith(`${href}/`);
  })?.id;

export default function LinkTabs({
  links,
  sections,
  ariaLabel = "Section navigation",
  className = "",
  variant = "tabs",
  collapsible = false,
  defaultCollapsed = false,
}) {
  const pathname = normalizePath(usePathname());
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const isSidebar = variant === "sidebar";
  const sidebarSections = sections || [
    {
      id: "main",
      title: "",
      links,
    },
  ];
  const activeLinkId = getActiveLinkId(
    isSidebar ? sidebarSections.flatMap((section) => section.links) : links,
    pathname,
  );

  if (isSidebar) {
    return (
      <aside
        aria-label={ariaLabel}
        className={`relative rounded-md border border-white/25 bg-primary-bg shadow-lg duration-300 ${
          isCollapsed ? "w-20" : "w-64"
        } ${className}`}
      >
        <div className="relative flex min-h-20 items-center justify-center">
          {/* logo section */}
          <Link
            href="/"
            aria-label="Go to La Fidelite home"
            className="relative flex items-center justify-center rounded-sm overflow-hidden w-full"
          >
            {isCollapsed ? (
              <Image
                src="/assets/logo.png"
                alt="La Fidelite"
                width={50}
                height={50}
                className="size-10 object-cover"
              />
            ) : (
              <div className="h-12 flex items-center justify-center w-full">
                <Image
                  src="/assets/full-logo.png"
                  alt="La Fidelite"
                  width={132}
                  height={25}
                  className="w-auto"
                  priority
                />
              </div>
            )}
          </Link>

          {collapsible && (
            <button
              type="button"
              aria-label={
                isCollapsed
                  ? "Expand dashboard navigation"
                  : "Collapse dashboard navigation"
              }
              aria-expanded={!isCollapsed}
              onClick={() => setIsCollapsed((current) => !current)}
              className="absolute -right-3 top-20.5 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-chocolate shadow-xl duration-300 hover:scale-110"
            >
              {isCollapsed ? (
                <FiChevronRight aria-hidden="true" className="size-4" />
              ) : (
                <FiChevronLeft aria-hidden="true" className="size-4" />
              )}
            </button>
          )}
        </div>

        <div
          aria-hidden="true"
          className="mx-4 h-px bg-linear-to-r from-transparent via-cream/50 to-transparent"
        />

        {collapsible && (
          <span className="sr-only">
            Dashboard navigation is {isCollapsed ? "collapsed" : "expanded"}.
          </span>
        )}

        <nav aria-label={ariaLabel} className="flex flex-col gap-5 p-4">
          {sidebarSections.map((section, index) => {
            const isLast = index === sidebarSections.length - 1;

            return (
              <section key={section.id} aria-labelledby={`${section.id}-title`}>
                <h2
                  id={`${section.id}-title`}
                  className={`mb-2 text-[9px] font-bold uppercase tracking-wide text-cream ${
                    isCollapsed ? "text-center" : "px-3"
                  }`}
                >
                  {section.title}
                </h2>

                <div className="flex flex-col gap-1">
                  {section.links.map((link) => {
                    const isActive = link.id === activeLinkId;

                    return (
                      <Link
                        key={link.id}
                        id={`${link.id}-link`}
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={link.ariaLabel || link.label}
                        title={isCollapsed ? link.label : undefined}
                        className={`flex h-10 items-center gap-3 rounded-sm px-3 text-sm font-bold transition-colors ${
                          isActive
                            ? "bg-chino/70 text-cream"
                            : "text-cream/80 hover:bg-white/10 hover:text-cream"
                        } ${isCollapsed ? "justify-center" : "justify-start"}`}
                      >
                        <TabIcon name={link.icon} />
                        {!isCollapsed && <span>{link.label}</span>}
                      </Link>
                    );
                  })}
                </div>

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="mt-4 h-px bg-linear-to-r from-transparent via-cream/50 to-transparent"
                  />
                )}
              </section>
            );
          })}
        </nav>
      </aside>
    );
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={`w-full border-b border-chino/70 ${className}`}
    >
      <div role="tablist" aria-label={ariaLabel} className="flex gap-2">
        {links.map((link) => {
          const isActive = link.id === activeLinkId;

          return (
            <Link
              key={link.id}
              id={`${link.id}-tab`}
              href={link.href}
              role="tab"
              aria-selected={isActive}
              aria-controls={link.panelId}
              aria-current={isActive ? "page" : undefined}
              aria-label={link.ariaLabel || link.label}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold uppercase transition-colors ${
                isActive
                  ? "bg-secondary-bg text-secondary-text"
                  : "text-chocolate hover:bg-cream hover:text-primary-bg"
              }`}
            >
              <TabIcon name={link.icon} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

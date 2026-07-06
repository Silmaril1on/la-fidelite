"use client";
import { Link } from "../../../i18n/navigation";

const sizeClasses = {
  sm: "py-1 px-2 text-xs gap-1.5",
  md: "py-2.5 px-4 text-sm gap-2.5",
  lg: "py-4 px-8 text-base gap-4.5",
};

const variantClasses = {
  fill: "border border-primary-bg bg-primary-bg text-primary-text hover:border-chocolate hover:bg-chocolate",
  outline:
    "border border-primary-bg bg-cream text-primary-bg hover:bg-primary-bg hover:text-primary-text",
  gradient:
    "border border-amber-500/60 bg-linear-to-r from-amber-500 via-yellow-500 to-amber-600 text-[#261D14] tracking-wide ",
};

const Spinner = () => (
  <span
    aria-hidden="true"
    className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
  />
);

export default function Button({
  id,
  text,
  icon,
  href,
  size = "md",
  variant = "fill",
  type = "button",
  onClick,
  loading = false,
  loadingText = "Loading...",
  disabled = false,
  ariaLabel,
  className = "",
}) {
  const isDisabled = disabled || loading;
  const contentText = loading ? loadingText : text;
  const classes = `inline-flex items-center justify-center rounded-xs cursor-pointer font-bold uppercase leading-none transition-colors disabled:cursor-wait disabled:opacity-70 ${
    sizeClasses[size] ?? sizeClasses.md
  } ${variantClasses[variant] ?? variantClasses.fill} ${className}`;
  const content = (
    <>
      {loading ? <Spinner /> : icon}
      <span>{contentText}</span>
    </>
  );

  if (href && !isDisabled) {
    return (
      <Link
        id={id}
        href={href}
        aria-label={ariaLabel || text}
        onClick={onClick}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      id={id}
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel || text}
      aria-busy={loading || undefined}
      className={classes}
    >
      {content}
    </button>
  );
}

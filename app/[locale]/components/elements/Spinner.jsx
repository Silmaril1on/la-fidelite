const Spinner = ({
  label = "Loading",
  className = "",
  ringClassName = "",
  showLabel = false,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-3 text-secondary-text ${className}`}
    >
      <span className="relative flex size-10 items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border-2 border-gold/25 ${ringClassName}`}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold border-r-cream"
        />
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-gold shadow-[0_0_18px_rgba(255,185,64,0.75)]"
        />
      </span>

      {showLabel && (
        <span className="text-xs font-bold uppercase text-secondary-text">
          {label}
        </span>
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default Spinner;

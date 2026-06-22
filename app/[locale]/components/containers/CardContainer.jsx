import BorderSvg from "../elements/BorderSvg";

const CardContainer = ({
  children,
  className = "",
  contentClassName = "",
  onClick,
  borderColor = "gold",
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-md bg-[radial-gradient(circle_at_18%_12%,rgba(252,185,19,0.18),transparent_28%),linear-gradient(135deg,#3b2509_0%,#6b4114_48%,#241405_100%)] p-3 text-cream shadow-[0_18px_45px_rgba(36,20,5,0.35)] ${className}`}
    >
      <BorderSvg color={borderColor} radius={8} strokeWidth={1.2} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-br from-cream/10 via-transparent to-black/25"
      />
      <div className={`relative z-10 ${contentClassName}`}>{children}</div>
    </div>
  );
};

export default CardContainer;

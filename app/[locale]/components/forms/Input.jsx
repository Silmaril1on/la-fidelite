import { forwardRef, useId } from "react";

const Input = forwardRef(
  (
    {
      id,
      label,
      note,
      error,
      icon,
      iconLabel,
      onIconClick,
      actionIcon,
      actionLabel,
      onActionClick,
      actionVariant = "default",
      className = "",
      inputClassName = "",
      type = "text",
      required = false,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedBy = [
      note ? `${inputId}-note` : null,
      error ? `${inputId}-error` : null,
    ]
      .filter(Boolean)
      .join(" ");
    const endIcon = actionIcon || icon;
    const endLabel = actionLabel || iconLabel;
    const handleEndClick = onActionClick || onIconClick;
    const actionColor =
      actionVariant === "danger"
        ? "text-crimson hover:text-crimson"
        : "text-emperor hover:text-chocolate";

    return (
      <div className={`flex w-full flex-col ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm mb-1 font-light text-cream capitalize"
          >
            {label}
            {required && <span className="text-crimson"> *</span>}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={type}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy || undefined}
            className={` w-full rounded-sm bg-chino px-4 py-2 text-sm outline-none transition-colors placeholder:text-chocolate/30 text-chocolate ${
              endIcon ? "pr-11" : ""
            } ${inputClassName}`}
            {...props}
          />

          {endIcon && (
            <button
              type="button"
              aria-label={endLabel}
              onClick={handleEndClick}
              className={`absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center transition-colors ${actionColor}`}
            >
              {endIcon}
            </button>
          )}
        </div>

        {note && (
          <p
            id={`${inputId}-note`}
            className="text-[10px] leading-5 text-cream/75"
          >
            {note}
          </p>
        )}

        {error && (
          <p
            id={`${inputId}-error`}
            className="text-xs font-semibold text-crimson"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;

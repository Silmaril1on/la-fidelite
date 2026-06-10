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

    return (
      <div className={`flex w-full flex-col gap-2 ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-semibold text-chocolate"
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
            className={`h-12 w-full border border-chino bg-white px-4 text-sm text-chocolate outline-none transition-colors placeholder:text-gray focus:border-gold ${
              icon ? "pr-11" : ""
            } ${inputClassName}`}
            {...props}
          />

          {icon && (
            <button
              type="button"
              aria-label={iconLabel}
              onClick={onIconClick}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-emperor transition-colors hover:text-chocolate"
            >
              {icon}
            </button>
          )}
        </div>

        {note && (
          <p id={`${inputId}-note`} className="text-xs leading-5 text-emperor">
            {note}
          </p>
        )}

        {error && (
          <p id={`${inputId}-error`} className="text-xs font-semibold text-crimson">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;

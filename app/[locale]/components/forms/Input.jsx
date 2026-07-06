import { forwardRef, useId, useState } from "react";
import { getCurrentLocationUrl } from "../../lib/utils/helpers";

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
      name,
      onChange,
      onLocationError,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState("");
    const inputId = id ?? generatedId;
    const isLocationInput = name === "location_url";
    const locationNoteId = isLocationInput ? `${inputId}-location-note` : null;
    const locationErrorId =
      isLocationInput && locationError ? `${inputId}-location-error` : null;
    const describedBy = [
      isLocationInput ? locationNoteId : note ? `${inputId}-note` : null,
      error ? `${inputId}-error` : null,
      locationErrorId,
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
    const handleCurrentLocationClick = async () => {
      setLocationError("");
      setIsLocating(true);

      try {
        const locationUrl = await getCurrentLocationUrl();
        onChange?.({
          target: {
            name,
            value: locationUrl,
          },
        });
      } catch (locationReadError) {
        setLocationError(locationReadError.message);
        onLocationError?.(locationReadError);
      } finally {
        setIsLocating(false);
      }
    };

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
            name={name}
            type={type}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy || undefined}
            className={` w-full rounded-sm bg-chino px-4 py-2 text-sm outline-none transition-colors placeholder:text-chocolate/30 text-chocolate ${
              endIcon ? "pr-11" : ""
            } ${inputClassName}`}
            onChange={onChange}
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

        {isLocationInput ? (
          <div
            id={locationNoteId}
            className="text-[10px] leading-5 text-cream/75"
          >
            <span>Use my current location. </span>
            <button
              type="button"
              onClick={handleCurrentLocationClick}
              disabled={isLocating || props.disabled}
              className="font-black uppercase text-gold underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-60"
            >
              {isLocating ? "Reading..." : "Click here"}
            </button>
          </div>
        ) : note ? (
          <div
            id={`${inputId}-note`}
            className="text-[10px] leading-5 text-cream/75"
          >
            {note}
          </div>
        ) : null}

        {locationError && (
          <p
            id={locationErrorId}
            className="text-xs font-semibold text-crimson"
          >
            {locationError}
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

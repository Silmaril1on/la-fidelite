import { forwardRef, useId } from "react";

const TextArea = forwardRef(
  (
    {
      id,
      label,
      note,
      error,
      className = "",
      textAreaClassName = "",
      required = false,
      rows = 5,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const textAreaId = id ?? generatedId;
    const describedBy = [
      note ? `${textAreaId}-note` : null,
      error ? `${textAreaId}-error` : null,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={`flex w-full flex-col gap-2 ${className}`}>
        {label && (
          <label htmlFor={textAreaId} className="text-sm font-light text-cream">
            {label}
            {required && <span className="text-crimson"> *</span>}
          </label>
        )}

        <textarea
          ref={ref}
          id={textAreaId}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`w-full resize-none rounded-xs bg-chino px-4 py-3 text-sm text-chocolate outline-none transition-colors placeholder:text-chocolate/30 ${textAreaClassName}`}
          {...props}
        />

        {note && (
          <p
            id={`${textAreaId}-note`}
            className="text-xs leading-5 text-cream/75"
          >
            {note}
          </p>
        )}

        {error && (
          <p
            id={`${textAreaId}-error`}
            className="text-xs font-semibold text-crimson"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

TextArea.displayName = "TextArea";

export default TextArea;

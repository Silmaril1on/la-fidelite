import Button from "../buttons/Button";
import Spinner from "../elements/Spinner";

const EmptyData = ({
  title,
  subTitle,
  message,
  icon,
  isLoading = false,
  loadingMessage,
  buttonText,
  buttonVariant,
  onClick,
  children,
}) => {
  return (
    <section className="flex min-h-80 w-full flex-col items-center justify-center rounded-md bg-primary-bg p-6 text-center">
      {icon && (
        <div className="mb-4 flex size-18 shadow-[-4px_-4px_10px_rgba(255,235,205,0.15),4px_4px_10px_rgba(45,20,5,0.65)] items-center justify-center rounded-full p-4 text-gold">
          <span className="text-4xl" aria-hidden="true">
            {icon}
          </span>
        </div>
      )}

      {(title || subTitle) && (
        <div className="flex flex-col items-center leading-none">
          {title && (
            <h2 className="text-primary-text text-2xl font-bold">{title}</h2>
          )}
          {subTitle && (
            <p className="leading-none max-w-md text-sm text-cream">
              {subTitle}
            </p>
          )}
        </div>
      )}

      {message && <p className="mt-4 text-sm text-chino/80">{message}</p>}

      <div className="mt-4">
        {isLoading && (
          <div className="flex flex-col items-center gap-2">
            <Spinner />
            {loadingMessage && (
              <p className="text-xs font-bold uppercase text-secondary-text">
                {loadingMessage}
              </p>
            )}
          </div>
        )}
      </div>

      {children && <div className="mt-4">{children}</div>}

      {buttonText && (
        <Button
          className="mt-5"
          onClick={onClick}
          text={buttonText}
          variant={buttonVariant}
        />
      )}
    </section>
  );
};

export default EmptyData;

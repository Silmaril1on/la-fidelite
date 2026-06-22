import Button from "../buttons/Button";
import Spinner from "../elements/Spinner";

const EmptyData = ({
  title,
  subTitle,
  isLoading = false,
  buttonText,
  buttonVariant,
  onClick,
}) => {
  return (
    <section className="flex flex-col items-center space-y-4">
      {(title || subTitle) && (
        <div className="flex flex-col items-center leading-none">
          {title && (
            <h2 className="text-primary-text font-bold text-xl">{title}</h2>
          )}
          {subTitle && <p className="text-secondary-text">{subTitle}</p>}
        </div>
      )}

      <div>{isLoading && <Spinner />}</div>
      <Button onClick={onClick} text={buttonText} variant={buttonVariant} />
    </section>
  );
};

export default EmptyData;

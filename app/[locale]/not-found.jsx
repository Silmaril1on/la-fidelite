import { Link } from "../i18n/navigation";

const NotFound = () => {
  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-3xl flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="secondary text-4xl text-gold">Page not found</p>
      <p className="max-w-xl text-sm leading-6 text-emperor">
        The page you typed or followed does not exist. Check the URL or go back
        to the homepage.
      </p>
      <Link
        href="/"
        className="rounded bg-chocolate px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-blue"
      >
        Back home
      </Link>
    </div>
  );
};

export default NotFound;

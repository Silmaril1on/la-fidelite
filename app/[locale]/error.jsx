"use client";

const Error = ({ error, reset }) => {
  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-3xl flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="secondary text-3xl text-crimson">Something went wrong</p>
      <p className="max-w-xl text-sm leading-6 text-emperor">
        We could not complete this request. Try again, or return to the home
        page if the problem continues.
      </p>
      {process.env.NODE_ENV === "development" && error?.message && (
        <pre className="max-w-full overflow-auto rounded border border-chino bg-cream p-4 text-left text-xs text-chocolate">
          {error.message}
        </pre>
      )}
      <button
        type="button"
        onClick={reset}
        className="rounded bg-chocolate px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-blue"
      >
        Try again
      </button>
    </div>
  );
};

export default Error;

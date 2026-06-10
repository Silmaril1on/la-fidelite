"use client";

import { FcGoogle } from "react-icons/fc";
import Input from "../../components/forms/Input";
import { Link } from "../../../i18n/navigation";

export default function AuthWrapper({
  title,
  fields,
  form,
  isSubmitting,
  submitLabel,
  submittingLabel,
  footerText,
  footerHref,
  footerLabel,
  onFieldChange,
  onSubmit,
  onGoogleClick,
}) {
  return (
    <section className="flex min-h-screen items-center justify-center bg-cream px-5 py-12">
      <div className="w-full max-w-xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-chocolate">{title}</h1>
        </div>

        <button
          type="button"
          onClick={onGoogleClick}
          className="mb-6 flex h-12 w-full items-center justify-center gap-3 border border-chino bg-white px-5 text-sm font-bold text-chocolate transition-colors hover:border-gold hover:bg-cream"
        >
          <FcGoogle className="size-5" />
          Sign in with Google
        </button>

        <div className="mb-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-chino" />
          <span className="text-xs font-bold uppercase text-emperor">or</span>
          <span className="h-px flex-1 bg-chino" />
        </div>

        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map(({ name, after, wrapperClassName = "", ...field }) => (
              <div key={name} className={wrapperClassName || "sm:col-span-2"}>
                <Input
                  {...field}
                  value={form[name]}
                  onChange={onFieldChange(name)}
                />
                {after}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full bg-primary-bg px-5 text-sm font-bold uppercase text-primary-text transition-colors hover:bg-chocolate disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-emperor">
          {footerText}{" "}
          <Link href={footerHref} className="font-bold text-blue hover:text-chocolate">
            {footerLabel}
          </Link>
        </p>
      </div>
    </section>
  );
}

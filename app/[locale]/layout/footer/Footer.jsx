import { useTranslations } from "next-intl";
import { Link } from "../../../i18n/navigation";

const Footer = () => {
  const t = useTranslations("Footer");
  const links = [
    { href: "/about", label: t("about") },
    { href: "/explore", label: t("explore") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <footer className="border-t border-chino/50 bg-chocolate text-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="secondary text-lg leading-none">La Fidelite</p>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold uppercase">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-gold"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

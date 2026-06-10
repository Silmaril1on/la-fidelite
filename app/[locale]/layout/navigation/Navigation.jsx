import { useTranslations } from "next-intl";
import { Link } from "../../../i18n/navigation";
import LocaleSwitcher from "../../components/elements/LocaleSwitcher";
import Motion from "../../components/motions/Motion";
import LoginSection from "./LoginSection";

const Navigation = () => {
  const t = useTranslations("Navigation");
  const links = [
    { href: "/about", label: t("about") },
    { href: "/explore", label: t("explore") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <header className="bg-primary-bg">
      <nav className="flex w-full items-center justify-between gap-6 px-5 py-4">
        <div className="flex space-x-10">
          <Motion animation="left" delay={0.6}>
            <LocaleSwitcher />
          </Motion>
          <div className="flex items-center gap-4 text-sm font-semibold uppercase tracking-normal ">
            {links.map((link, idx) => (
              <Motion key={link.href} animation="fade" delay={idx * 0.2}>
                <Link href={link.href} className="text-hover">
                  {link.label}
                </Link>
              </Motion>
            ))}
          </div>
        </div>
        <Link
          href="/"
          className="secondary text-xl leading-none text-chocolate"
          aria-label="La Fidelite home"
        >
          La Fidelite
        </Link>
        <LoginSection />
      </nav>
    </header>
  );
};

export default Navigation;

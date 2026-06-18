import { Jost, Luckiest_Guy } from "next/font/google";
import { hasLocale } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import "./globals.css";
import { routing } from "../i18n/routing";
import Navigation from "./layout/navigation/Navigation";
import Footer from "./layout/footer/Footer";
import StoreProvider from "./lib/store/StoreProvider";
import NavigationWrapper from "./layout/navigation/NavigationWrapper";
import Toast from "./components/elements/Toast";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const luckiestGuy = Luckiest_Guy({
  variable: "--font-luckiest-guy",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata = {
  title: "La Fidelite",
  description: "La Fidelite multilingual experience",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${jost.variable} ${luckiestGuy.variable} h-full antialiased`}
    >
      <body className="primary min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <StoreProvider>
            <NavigationWrapper />
            <main className="flex-1 flex w-full flex-col min-h-screen">
              {children}
            </main>
            <Footer />
            <Toast />
          </StoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

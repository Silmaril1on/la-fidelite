import { useTranslations } from "next-intl";
import HomeHero from "./layout/home/HomeHero";
import HomeExploreUs from "./layout/home/HomeExploreUs";
import HomeShowCase from "./layout/home/HomeShowCase";

export default function Home() {
  const t = useTranslations("Home");

  return (
    <div className="space-y-5 ">
      <HomeHero />
      <HomeExploreUs />
      <HomeShowCase />
    </div>
  );
}

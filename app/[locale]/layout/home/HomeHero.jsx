import { unstable_noStore as noStore } from "next/cache";
import ProductCard from "../../components/containers/ProductCard";
import SectionContainer from "../../components/containers/SectionContainer";
import { getActiveHats } from "../../lib/services/hats/hats";
import { createSupabaseAdminClient } from "../../lib/supabase/supabaseServer";

const getHeroHats = async () => {
  noStore();

  try {
    return getActiveHats(createSupabaseAdminClient(), 2);
  } catch {
    return [];
  }
};

const HomeHero = async () => {
  const hats = await getHeroHats();
  const hat = hats[0];
  const horizontalHat = hats[1] || hat;

  return (
    <SectionContainer
      className="bg-secondary-bg"
      title="Bienvenue a La Fidelite"
      subTitle="Votre destination pour une experience de fidelite exceptionnelle."
    >
      {hat ? (
        <div className="mt-3 flex flex-col gap-5">
          <div className="grid grid-cols-5">
            <ProductCard hat={hat} />
          </div>
          <div className="grid grid-cols-2">
            <ProductCard hat={horizontalHat} variant="horizontal" />
          </div>
        </div>
      ) : (
        <div className="flex min-h-80 items-center justify-center border border-cream/15 text-cream/70">
          No active hats yet.
        </div>
      )}
    </SectionContainer>
  );
};

export default HomeHero;

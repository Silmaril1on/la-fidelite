import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { createSupabaseAdminClient } from "../../lib/supabase/supabaseServer";
import { getHatBySlug } from "../../lib/services/hats/hats";
import HatProfile from "./HatProfile";

const getCachedHatBySlug = unstable_cache(
  async (slug) => getHatBySlug(createSupabaseAdminClient(), slug),
  ["hat-profile-by-slug-v1"],
  {
    revalidate: 10800,
    tags: ["hat-profile"],
  },
);

export async function generateMetadata({ params }) {
  const { hatname } = await params;
  const hat = await getCachedHatBySlug(hatname);

  if (!hat) {
    return {
      title: "LA Fidelite | Hat not found",
    };
  }

  return {
    title: `LA Fidelite | ${hat.name}`,
    description: hat.description || `View ${hat.name} by La Fidelite.`,
  };
}

export default async function HatProfilePage({ params }) {
  const { hatname } = await params;
  const hat = await getCachedHatBySlug(hatname);

  if (!hat) {
    notFound();
  }

  return <HatProfile hat={hat} />;
}

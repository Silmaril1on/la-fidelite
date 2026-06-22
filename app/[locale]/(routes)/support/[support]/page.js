import { notFound } from "next/navigation";
import { getSupportPageData } from "@/app/[locale]/lib/local-db/pageSupportData";
import SupportPageContent from "../SupportPageContent";
import { SUPPORT_PAGE_CONFIGS, VALID_SUPPORT_PAGES } from "../supportConfigs";

export function generateStaticParams() {
  return VALID_SUPPORT_PAGES.map((support) => ({ support }));
}

export async function generateMetadata({ params }) {
  const { support } = await params;
  const config = SUPPORT_PAGE_CONFIGS[support];

  if (!config) return {};

  return config.metadata;
}

export default async function SupportPage({ params }) {
  const { support } = await params;
  const config = SUPPORT_PAGE_CONFIGS[support];
  const page = config ? getSupportPageData(config.dataKey) : null;

  if (!page) {
    notFound();
  }

  return <SupportPageContent page={page} />;
}

import { Contacts, Features, HomeHero, HomeStats, Testimonials } from "@/components";
import { getSiteSettings } from "@/lib/content/site";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export default async function Home() {
  const locale = (await getLocale()) as Locale;
  const site = await getSiteSettings(locale);

  return (
    <main className="relative overflow-x-hidden">
      <HomeHero />
      <HomeStats />
      <Features />
      {/* TO DO : PARTNERS */}
      <Contacts settings={site} />
      <Testimonials />
    </main>
  );
}

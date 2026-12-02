import { Contacts, Footer, Header } from "@/components";
import { getSiteChrome } from "@/lib/content/chrome";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const { blogLinks, site } = await getSiteChrome(locale);

  return <>
    <Header blogLinks={blogLinks} />
    <div className="pt-20 overflow-x-hidden relative">
      {children}
    </div>
    <Contacts settings={site} />
    <Footer socials={site.footerSocials} />
  </>;
}

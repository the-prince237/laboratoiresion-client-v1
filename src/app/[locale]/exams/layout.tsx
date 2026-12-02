import React from 'react'
import { ContentLayout } from '@/components'
import { getExamCategories, getExamNames } from '@/lib/content/exams'
import { getServiceImages } from '@/lib/content/services'
import { getSiteChrome } from '@/lib/content/chrome'
import { FALLBACK_HERO_IMAGE } from '@/lib/content/defaults'
import { getLocale, getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';

export const generateMetadata = async () => {
  const locale = (await getLocale()) as Locale
  const t = await getTranslations('exams')
  const [examNames, slideImages] = await Promise.all([
    getExamNames(locale),
    getServiceImages(locale),
  ])
  const keywords = t.raw('meta.keywords') as string[]

  const metaImages = slideImages.map((src) => ({
    url: src,
    width: 800,
    height: 600,
    alt: t('meta.title'),
  }))

  return ({
  title: t('meta.title'),
  description: t('meta.description'),
  keywords: [
    ...keywords,
    ...examNames,
  ],
  openGraph: {
    title: t('meta.title'),
    description: t('meta.description'),
    type: "website",
    url: `https://www.laboratoiresion.com${locale === 'en' ? '/en' : ''}/exams`,
    siteName: t('meta.siteName'),
    images: metaImages,
  },
  twitter: {
    card: "summary_large_image",
    title: t('meta.title'),
    description: t('meta.description'),
  },
})
};

const Layout = async ({ children }: { children: React.ReactNode}) => {
  const locale = (await getLocale()) as Locale
  const t = await getTranslations('exams')
  const [examCategories, slideImages, chrome] = await Promise.all([
    getExamCategories(locale),
    getServiceImages(locale),
    getSiteChrome(locale),
  ])

  return (
    <ContentLayout
      chrome={chrome}
      sidebarProps={{ title: t('layout.sidebarTitle'), sections: examCategories.map(({ label, tag }) => ({
        label, link: `/exams/${tag}#${tag}`
      }))}}
      contentHeroProps={{
        images: slideImages.length > 0 ? slideImages : [FALLBACK_HERO_IMAGE],
        title: t('layout.heroTitle'),
        description: t('layout.heroDescription'),
      }}
    >
      {children}
    </ContentLayout>
  )
}

export default Layout

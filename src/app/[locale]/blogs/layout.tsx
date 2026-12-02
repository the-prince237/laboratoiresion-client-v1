import { ContentLayout } from '@/components'
import { CustomLayoutProps } from '@/types'
import React from 'react'
import { getBlogSections } from '@/lib/content/blogs'
import { getSiteChrome } from '@/lib/content/chrome'
import { getLocale, getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'

const Layout = async ({ children }: CustomLayoutProps) => {
  const locale = (await getLocale()) as Locale
  const t = await getTranslations('blogs')

  const [blogSections, chrome] = await Promise.all([
    getBlogSections(locale),
    getSiteChrome(locale),
  ])
  const sections = blogSections.map(({ label, tag }) => ({ label, link: `/blogs/${tag}` }))

  return <ContentLayout
    chrome={chrome}
    sidebarProps={{
      title: t('sidebarTitle'),
      sections
    }}
    contentHeroProps={{
      title: t('heroTitle'),
      description: t('heroDescription'),
      images: [""]
    }}
    showHero={false}
  >
    {children}
  </ContentLayout>
}

export default Layout

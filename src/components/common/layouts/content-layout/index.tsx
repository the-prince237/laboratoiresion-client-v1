import { Contacts } from '@/components/home'
import React from 'react'
import { Footer } from '../../footer'
import { Header } from '../../header'
import { ResponsiveSidebarDrawer } from './responsive-sidebar-drawer'
import { ContentLayoutProps, CustomLayoutProps, SidebarProps } from '@/types'
import { ContentLayoutHero } from './content-layout-hero'
import type { SiteChrome } from '@/lib/content/chrome'

/**
 * `chrome` porte les données communes au site (liens de blog, coordonnées,
 * réseaux sociaux) lues dans MongoDB par le layout serveur appelant : l'en-tête,
 * la section contacts et le pied de page sont des composants client et ne
 * peuvent pas interroger la base eux-mêmes.
 */
export const ContentLayout = ({
  sidebarProps,
  contentHeroProps,
  children,
  showHero = true,
  chrome,
}: {
  sidebarProps: SidebarProps
  contentHeroProps: ContentLayoutProps
  showHero?: boolean
  chrome: SiteChrome
} & CustomLayoutProps) => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <ResponsiveSidebarDrawer {...sidebarProps} />
      <Header blogLinks={chrome.blogLinks} />
      <main className="flex-1">
        <div className="space-y-16 pb-40">
          {showHero && <ContentLayoutHero {...contentHeroProps} />}
          {children}
        </div>
        <Contacts settings={chrome.site} />
        <Footer socials={chrome.site.footerSocials} />
      </main>
    </div>
  )
}

import { ServiceContent, ServiceHero } from '@/components'
import { getService } from '@/lib/content/services'
import type { CustomPageProps } from '@/types'
import { getLocale } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { notFound } from 'next/navigation'
import React from 'react'

const page = async ({ params }: CustomPageProps<{ serviceTag: string }>) => {
  const locale = (await getLocale()) as Locale
  const { serviceTag } = await params
  const service = await getService(locale, serviceTag)

  if (!service) notFound()

  return (
    <main className='flex flex-col w-screen'>
      <ServiceHero service={service} />
      <ServiceContent service={service} />
    </main>
  )
}

export default page

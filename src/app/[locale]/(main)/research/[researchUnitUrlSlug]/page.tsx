import Image from 'next/image'
import React from 'react'
import { getResearchUnit } from '@/lib/content/research';
import { getSiteSettings } from '@/lib/content/site';
import { resolveIcon } from '@/lib/icons/registry';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Contacts, Title1 } from '@/components';
import { Metadata } from 'next';
import { logo } from '../../../../../../public';
import type { CustomPageProps } from '@/types';

type ResearchUnitPageProps = CustomPageProps<{ researchUnitUrlSlug: string }>;

export async function generateMetadata(
  { params }: ResearchUnitPageProps,
): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const urlSlug = (await params).researchUnitUrlSlug;
  const unit = await getResearchUnit(locale, urlSlug)

  const t = await getTranslations({ locale, namespace: 'research' });
  const brand = locale === 'en' ? 'SION Laboratories' : 'Laboratoire Sion';
  const ogLocale = locale === 'en' ? 'en_US' : 'fr_FR';

  if (!unit) {
    return {
      title: t('fallback.title'),
      description: t('fallback.description'),
      openGraph: {
        title: t('fallback.title'),
        description: t('fallback.description'),
        url: `https://laboratoiresion.org/recherche`,
        siteName: brand,
        images: [
          {
            url: 'https://www.laboratoiresion.org/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo.2ca32a69.png&w=640&q=75',
            width: 800,
            height: 600,
            alt: brand,
          },
        ],
        locale: ogLocale,
        type: 'website',
      },
    }
  }

  const baseUrl = 'https://laboratoiresion.org/research'
  const url = `${baseUrl}/${urlSlug}`

  return {
    title: `${unit.title} | ${brand}`,
    description: unit.description,
    keywords: locale === 'en'
      ? [
          unit.title,
          'SION Laboratories',
          'medical research',
          'laboratory medicine',
          'scientific innovation',
          'medical diagnosis',
          'medical imaging',
          'Central Africa',
        ]
      : [
          unit.title,
          'laboratoire sion',
          'recherche médicale',
          'biologie médicale',
          'innovation scientifique',
          'diagnostic médical',
          'imagerie médicale',
          'Afrique centrale',
        ],
    authors: [{ name: 'Laboratoire Sion', url: 'https://laboratoiresion.org' }],
    openGraph: {
      title: `${unit.title} | ${brand}`,
      description: unit.description,
      url,
      siteName: brand,
      images: [
        {
          url: unit.image,
          width: 1200,
          height: 630,
          alt: `${unit.title} | ${brand}`,
        },
      ],
      locale: ogLocale,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${unit.title} | ${brand}`,
      description: unit.description,
      images: [unit.image],
      creator: '@LaboratoireSion',
    },
    other: {
      // JSON-LD structured data for Google & research indexing
      'application/ld+json': JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ResearchProject',
        name: unit.title,
        description: unit.description,
        url,
        image: unit.image,
        inLanguage: locale,
        funder: {
          '@type': 'Organization',
          name: 'Laboratoire Sion',
          url: 'https://laboratoiresion.org',
          logo: logo.src,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Laboratoire Sion',
          sameAs: [
            'https://www.facebook.com/profile.php?id=61595454561568&sfnsn=wa&mibextid=RUbZ1f',
          ],
        },
        keywords: [
          unit.title,
          'medical research',
          'biological sciences',
          'laboratoire sion',
          'africa medical research',
        ],
      }),
    },
  }
}

const ResearchUnitPage = async ({ params }: ResearchUnitPageProps) => {
    const locale = (await getLocale()) as Locale;
    const { researchUnitUrlSlug } = await params;
    const [researchUnit, site] = await Promise.all([
      getResearchUnit(locale, researchUnitUrlSlug),
      getSiteSettings(locale),
    ])

    if(!researchUnit){
      return notFound()
    }

    const { title, image, imageAlt, short, description, icon } = researchUnit
    const Icon = resolveIcon(icon)

    return (
      <div className='page'>
        <div className='relative h-[60vh] w-full'>
          <Image
            alt={imageAlt}
            src={image}
            width={10000}
            height={10000}
            className='absolute h-full w-full object-cover brightness-70'
          />
          <div className='w-full h-[200px] absolute bottom-0 left-0 bg-gradient-to-t from-black to-transparent' />
          <div className='padded-x gap-4 text-white relative flex h-full w-full flex-col justify-end py-10'>
            <Icon size={72} />
            <Title1>{title}</Title1>
          </div>
        </div>

        <div className='padded-x padded-y'>
          <div className='flex flex-col gap-10 w-full lg:items-center lg:text-center'>
            <h2 className='font-bold text-2xl max-w-xl'>{short}</h2>
            <p className='font-light lg:text-xl max-w-4xl'>{description}</p>
          </div>
        </div>

        <Contacts settings={site} />
      </div>
    )
}

export default ResearchUnitPage
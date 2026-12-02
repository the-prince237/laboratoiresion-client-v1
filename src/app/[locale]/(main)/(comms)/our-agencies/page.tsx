import React from 'react';
import { getLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { getAgenciesByCity } from '@/lib/content/site';
import { AgenciesView } from './agencies-view';

const LaboratoireSionSites = async () => {
  const locale = (await getLocale()) as Locale;
  const cities = await getAgenciesByCity(locale);

  return <AgenciesView cities={cities} />;
};

export default LaboratoireSionSites;

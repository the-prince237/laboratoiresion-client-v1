'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, Mail, MapPin, Clock, Shield, Zap, Lock, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib';
import type { PublicAgency, PublicCityAgencies } from '@/lib/content/types';

/**
 * Affichage des agences. Les données viennent de MongoDB : les adresses,
 * services et mentions sont déjà traduits côté serveur, il n'y a donc plus de
 * table de correspondance entre libellés en dur et clés de traduction.
 */

const trustFeatures = [
  { icon: Shield, key: 'certified' },
  { icon: Zap, key: 'fast' },
  { icon: Lock, key: 'confidential' }
] as const;

const AgencyCard: React.FC<{ agency: PublicAgency }> = ({ agency }) => {
  const t = useTranslations('agencies');
  const mapQuery = encodeURIComponent(`${agency.name} ${agency.address}`);

  return (
    <Card className="hover:shadow-lg transition-shadow duration-300 border-border bg-card">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl text-foreground mb-2">{agency.name}</CardTitle>
            <CardDescription className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary/60" />
              <span>{agency.address}</span>
            </CardDescription>
          </div>
        </div>
        {agency.badges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {agency.badges.map((badge, idx) => (
              <Badge key={idx} variant="secondary" className="bg-primary/10 text-primary border-primary/50">
                {/^(24|service 24)/i.test(badge) && <Clock className="w-3 h-3 mr-1" />}
                {badge}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">{t('card.contactDetails')}</h4>
            <div className="space-y-2">
              {agency.phones.map((phone, idx) => (
                <a
                  key={idx}
                  href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary/60 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>{phone}</span>
                </a>
              ))}
              {agency.email && (
                <a
                  href={`mailto:${agency.email}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary/60 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{agency.email}</span>
                </a>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">{t('card.availableServices')}</h4>
            <div className="flex flex-wrap gap-2">
              {agency.services.map((service, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {service}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {agency.phones[0] && (
              <Button
                size="sm"
                className="bg-primary/80 hover:bg-primary text-white"
                onClick={() => window.open(`tel:${agency.phones[0].replace(/[^+\d]/g, '')}`, '_self')}
              >
                <Phone className="w-4 h-4 mr-2" />
                {t('card.call')}
              </Button>
            )}
            {agency.email && (
              <Button
                size="sm"
                variant="outline"
                className="border-teal-600 text-primary/60 hover:bg-teal-50"
                onClick={() => window.open(`mailto:${agency.email}`, '_blank')}
              >
                <Mail className="w-4 h-4 mr-2" />
                {t('card.email')}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                window.open(`https://www.google.com/maps/search/?api=1&query=${mapQuery}`, '_blank')
              }
            >
              <MapPin className="w-4 h-4 mr-2" />
              {t('card.directions')}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const scrollToAgencies = () => {
  document.getElementById('agencies-section')?.scrollIntoView({ behavior: 'smooth' });
};


const AgenciesSection: React.FC<{ cities: PublicCityAgencies[] }> = ({ cities }) => {
  const t = useTranslations('agencies');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const sectionsRef = useRef<HTMLDivElement>({} as HTMLDivElement);
  const buttonsRef = useRef<HTMLDivElement>({} as HTMLDivElement);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-50% 0px -80% 0px', // Trigger when section is at center of viewport
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
        if (!entry.isIntersecting) {
          setActiveSection(null);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Observe all sections
    const element = sectionsRef.current;
    if (element) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
    };
  }, []);


  const filteredData = selectedCity === 'all'
    ? cities
    : cities.filter(city => city.city === selectedCity);

  {/* Section Agences */}
  return (
      <section ref={sectionsRef} id="agencies-section" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {t('locations.title')}
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                {t('locations.description')}
              </p>
            </div>

            <Tabs value={selectedCity} onValueChange={setSelectedCity} className="w-full gap-12">
              <div onClick={scrollToAgencies} ref={buttonsRef} className={cn('w-full flex justify-center',
                {
                  'fixed bottom-0 bg-[#f7f7f7] py-3 items-center md:py-6 z-50 left-0 px-4': activeSection === 'agencies-section',
                  'relative bottom-0': activeSection !== 'agencies-section',
                },)}>
                <TabsList
                  className="grid w-full max-w-2xl mx-auto"
                  style={{ gridTemplateColumns: `repeat(${cities.length + 1}, minmax(0, 1fr))` }}
                >
                  <TabsTrigger value="all">{t('locations.all')}</TabsTrigger>
                  {cities.map((cityData) => (
                    <TabsTrigger key={cityData.city} value={cityData.city}>
                      {cityData.city}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent value={selectedCity} className="space-y-12">
                {filteredData.map((cityData) => (
                  <div key={cityData.city}>
                    <div className="mb-6">
                      <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                        {cityData.city}
                      </h3>
                      <p className="text-muted-foreground">
                        {t('locations.available', { count: cityData.agencies.length })}
                      </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {cityData.agencies.map((agency) => (
                        <AgencyCard key={agency.slug} agency={agency} />
                      ))}
                    </div>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

  )
}

export const AgenciesView: React.FC<{ cities: PublicCityAgencies[] }> = ({ cities }) => {
  const t = useTranslations('agencies');
  return (
    <div className="min-h-screen overflow-x-hidden relative">
      {/* Section Hero */}
      <section className="relative border-b border-border">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/50">
              {t('hero.badge')}
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              {t('hero.title')}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {t('hero.description')}
            </p>
            <Button
              size="lg"
              className="bg-primary/80 hover:bg-primary text-white text-lg px-8"
              onClick={scrollToAgencies}
            >
              {t('hero.cta')}
              <ChevronDown className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Section Confiance et Crédibilité */}
      <section className="py-16 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {t('trust.title')}
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t('trust.description')}
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {trustFeatures.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Card key={idx} className="text-center border-border hover:border-teal-200 transition-colors">
                    <CardHeader>
                      <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <Icon className="w-8 h-8 text-primary/60" />
                      </div>
                      <CardTitle className="text-xl mb-2">{t(`trust.features.${feature.key}.title`)}</CardTitle>
                      <CardDescription>{t(`trust.features.${feature.key}.description`)}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <AgenciesSection cities={cities} />
    </div>
  );
};

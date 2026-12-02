import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getSiteSettings, listAgencies } from '@/lib/admin/repository';
import { AgenciesManager } from './agencies-manager';
import { SiteSettingsForm } from './site-settings-form';

export const metadata = { title: 'Agences & contacts | Administration SION' };

export default async function ContactsPage() {
  await requireAdmin();

  const [agencies, settings] = await Promise.all([listAgencies(), getSiteSettings()]);

  return (
    <>
      <PageHeader
        title="Agences & informations de contact"
        description="Les agences de la page /our-agencies, puis les coordonnées et réseaux sociaux affichés au bas de chaque page et dans le pied de page."
      />

      <div className="flex flex-col gap-10">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Agences</h2>
          <AgenciesManager agencies={agencies} />
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">Coordonnées & réseaux sociaux</h2>
          <SiteSettingsForm settings={settings} />
        </section>
      </div>
    </>
  );
}

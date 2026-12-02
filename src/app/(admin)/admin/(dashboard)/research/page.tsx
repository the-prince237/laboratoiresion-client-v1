import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listResearchUnits } from '@/lib/admin/repository';
import { ResearchManager } from './research-manager';

export const metadata = { title: 'Recherche | Administration SION' };

export default async function ResearchPage() {
  await requireAdmin();
  const units = await listResearchUnits();

  return (
    <>
      <PageHeader
        title="Unités de recherche"
        description="Chaque unité apparaît sur /research et dispose de sa propre page de détail."
      />
      <ResearchManager units={units} />
    </>
  );
}

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listServices } from '@/lib/admin/repository';
import { ServicesTable } from './services-table';

export const metadata = { title: 'Services | Administration SION' };

export default async function ServicesPage() {
  await requireAdmin();
  const services = await listServices();

  return (
    <>
      <PageHeader
        title="Services"
        description="Analyses biologiques, imagerie médicale, exploration fonctionnelle : bandeau, cartes et FAQ de chaque page de service."
      >
        <Button asChild>
          <Link href="/admin/services/new">
            <Plus className="mr-2 h-4 w-4" />
            Nouveau service
          </Link>
        </Button>
      </PageHeader>

      <ServicesTable services={services} />
    </>
  );
}

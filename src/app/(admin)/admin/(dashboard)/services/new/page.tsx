import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listServices } from '@/lib/admin/repository';
import { ServiceEditor } from '../service-editor';

export default async function NewServicePage() {
  await requireAdmin();
  const services = await listServices();
  const nextOrder = services.reduce((max, service) => Math.max(max, service.order + 1), 0);

  return (
    <>
      <Link
        href="/admin/services"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Services
      </Link>

      <PageHeader title="Nouveau service" />
      <ServiceEditor service={null} nextOrder={nextOrder} />
    </>
  );
}

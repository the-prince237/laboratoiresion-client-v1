import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getServiceByTag } from '@/lib/admin/repository';
import { stripRichText } from '@/lib/rich-text';
import { ServiceEditor } from '../service-editor';

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ serviceTag: string }>;
}) {
  await requireAdmin();
  const { serviceTag } = await params;

  const service = await getServiceByTag(serviceTag);
  if (!service) notFound();

  return (
    <>
      <Link
        href="/admin/services"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Services
      </Link>

      <PageHeader
        title={stripRichText(service.title.fr) || service.tag}
        description={`Dernière modification : ${new Date(service.updatedAt).toLocaleString('fr-FR')}`}
      />

      <ServiceEditor service={service} nextOrder={service.order} />
    </>
  );
}

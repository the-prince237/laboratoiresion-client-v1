import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getExamCategoryByTag } from '@/lib/admin/repository';
import { CategoryEditor } from '../category-editor';

export default async function EditExamCategoryPage({
  params,
}: {
  params: Promise<{ categoryTag: string }>;
}) {
  await requireAdmin();
  const { categoryTag } = await params;

  const category = await getExamCategoryByTag(categoryTag);
  if (!category) notFound();

  return (
    <>
      <Link
        href="/admin/exams"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Catalogue d&apos;examens
      </Link>

      <PageHeader
        title={category.label.fr || category.tag}
        description={`Dernière modification : ${new Date(category.updatedAt).toLocaleString('fr-FR')}`}
      />

      <CategoryEditor category={category} nextOrder={category.order} />
    </>
  );
}

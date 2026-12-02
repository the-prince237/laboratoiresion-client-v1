import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listExamCategorySummaries } from '@/lib/admin/repository';
import { CategoryEditor } from '../category-editor';

export default async function NewExamCategoryPage() {
  await requireAdmin();
  const categories = await listExamCategorySummaries();
  const nextOrder = categories.reduce((max, category) => Math.max(max, category.order + 1), 0);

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
        title="Nouvelle catégorie"
        description="Les six colonnes habituelles sont pré-remplies ; adaptez-les avant d'importer vos lignes."
      />

      <CategoryEditor category={null} nextOrder={nextOrder} />
    </>
  );
}

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listExamCategorySummaries } from '@/lib/admin/repository';
import { CategoriesTable } from './categories-table';

export const metadata = { title: "Examens | Administration SION" };

export default async function ExamsPage() {
  await requireAdmin();
  const categories = await listExamCategorySummaries();

  return (
    <>
      <PageHeader
        title="Catalogue d'examens"
        description="Chaque catégorie définit ses propres colonnes et ses lignes. L'import CSV permet de mettre à jour les tarifs en masse."
      >
        <Button asChild>
          <Link href="/admin/exams/new">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle catégorie
          </Link>
        </Button>
      </PageHeader>

      <CategoriesTable categories={categories} />
    </>
  );
}

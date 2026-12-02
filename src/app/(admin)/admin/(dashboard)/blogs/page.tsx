import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { countArticlesBySection, listBlogSections } from '@/lib/admin/repository';
import { SectionsManager } from './sections-manager';

export const metadata = { title: 'Blog & articles | Administration SION' };

export default async function BlogsPage() {
  await requireAdmin();

  const [sections, articleCounts] = await Promise.all([
    listBlogSections(),
    countArticlesBySection(),
  ]);

  return (
    <>
      <PageHeader
        title="Blog & articles"
        description="Les sections structurent la page /blogs et le menu du site. Chaque article porte un PDF et ses métadonnées, en français et en anglais."
      />
      <SectionsManager sections={sections} articleCounts={articleCounts} />
    </>
  );
}

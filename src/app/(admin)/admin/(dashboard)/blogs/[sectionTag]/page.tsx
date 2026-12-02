import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getBlogSectionByTag, listBlogArticles } from '@/lib/admin/repository';
import { ArticlesTable } from './articles-table';

export default async function SectionArticlesPage({
  params,
}: {
  params: Promise<{ sectionTag: string }>;
}) {
  await requireAdmin();
  const { sectionTag } = await params;

  const section = await getBlogSectionByTag(sectionTag);
  if (!section) notFound();

  const articles = await listBlogArticles(sectionTag);

  return (
    <>
      <Link
        href="/admin/blogs"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Toutes les sections
      </Link>

      <PageHeader
        title={section.label.fr || section.tag}
        description={`Articles de la section /blogs/${section.tag}.`}
      >
        <Button asChild>
          <Link href={`/admin/blogs/${section.tag}/article/new`}>
            <Plus className="mr-2 h-4 w-4" />
            Nouvel article
          </Link>
        </Button>
      </PageHeader>

      <ArticlesTable sectionTag={section.tag} articles={articles} />
    </>
  );
}

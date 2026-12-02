import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getBlogSectionByTag, listBlogArticles } from '@/lib/admin/repository';
import { ArticleForm } from '../../article-form';

export default async function NewArticlePage({
  params,
}: {
  params: Promise<{ sectionTag: string }>;
}) {
  await requireAdmin();
  const { sectionTag } = await params;

  const section = await getBlogSectionByTag(sectionTag);
  if (!section) notFound();

  const articles = await listBlogArticles(sectionTag);
  const nextNumber = articles.reduce((max, article) => Math.max(max, article.number + 1), 1);

  return (
    <>
      <Link
        href={`/admin/blogs/${sectionTag}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {section.label.fr || sectionTag}
      </Link>

      <PageHeader
        title="Nouvel article"
        description="Le français est obligatoire ; l'anglais retombe sur le français s'il est laissé vide."
      />

      <ArticleForm
        sectionTag={sectionTag}
        sectionLabel={section.label.fr || sectionTag}
        article={null}
        nextNumber={nextNumber}
      />
    </>
  );
}

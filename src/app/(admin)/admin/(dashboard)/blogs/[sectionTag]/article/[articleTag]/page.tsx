import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { getBlogArticleByTag, getBlogSectionByTag } from '@/lib/admin/repository';
import { ArticleForm } from '../../article-form';

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ sectionTag: string; articleTag: string }>;
}) {
  await requireAdmin();
  const { sectionTag, articleTag } = await params;

  const [section, article] = await Promise.all([
    getBlogSectionByTag(sectionTag),
    getBlogArticleByTag(sectionTag, articleTag),
  ]);

  if (!section || !article) notFound();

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
        title={article.title.fr || article.tag}
        description={`Dernière modification : ${new Date(article.updatedAt).toLocaleString('fr-FR')}`}
      />

      <ArticleForm
        sectionTag={sectionTag}
        sectionLabel={section.label.fr || sectionTag}
        article={article}
        nextNumber={article.number}
      />
    </>
  );
}

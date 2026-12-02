'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConfirmButton, EmptyState, StatusMessage } from '@/components/admin';
import type { AdminBlogArticle } from '@/lib/admin/repository';
import { deleteBlogArticle } from '../actions';

export function ArticlesTable({
  sectionTag,
  articles,
}: {
  sectionTag: string;
  articles: AdminBlogArticle[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  if (articles.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <StatusMessage status={status} />
        <EmptyState
          title="Aucun article dans cette section"
          description="Utilisez « Nouvel article » pour en ajouter un : titre, résumé, image et PDF, en français et en anglais."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <StatusMessage status={status} />

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">N°</TableHead>
              <TableHead>Titre</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>PDF</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article) => (
              <TableRow key={article.id}>
                <TableCell className="text-sm text-muted-foreground">{article.number}</TableCell>

                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{article.title.fr || article.tag}</span>
                    <span className="text-xs text-muted-foreground">
                      {article.title.en || '— pas de version anglaise'}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">{article.date}</TableCell>

                <TableCell className="text-sm">
                  <div className="flex flex-col gap-1">
                    {article.pdfPath.fr ? (
                      <a
                        href={article.pdfPath.fr}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        FR <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground">FR manquant</span>
                    )}
                    {article.pdfPath.en ? (
                      <a
                        href={article.pdfPath.en}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        EN <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground">EN manquant</span>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  {article.isPublished ? (
                    <Badge variant="secondary">Publié</Badge>
                  ) : (
                    <Badge variant="outline">Brouillon</Badge>
                  )}
                </TableCell>

                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/blogs/${sectionTag}/article/${article.tag}`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </Link>
                    </Button>
                    <ConfirmButton
                      label="Supprimer"
                      title={`Supprimer « ${article.title.fr || article.tag} » ?`}
                      description="L'article disparaîtra du site. Le PDF téléversé reste dans la bibliothèque de médias."
                      onConfirm={() => deleteBlogArticle(sectionTag, article.tag)}
                      onDone={(result) => {
                        setStatus(result);
                        if (result.ok) router.refresh();
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

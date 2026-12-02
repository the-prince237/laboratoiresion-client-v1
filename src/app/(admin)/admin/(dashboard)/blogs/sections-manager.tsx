'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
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
import { resolveIcon } from '@/lib/icons/registry';
import type { AdminBlogSection } from '@/lib/admin/repository';
import { deleteBlogSection } from './actions';
import { SectionDialog } from './section-dialog';

export type SectionsManagerProps = {
  sections: AdminBlogSection[];
  articleCounts: Record<string, number>;
};

export function SectionsManager({ sections, articleCounts }: SectionsManagerProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBlogSection | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const nextOrder = sections.reduce((max, section) => Math.max(max, section.order + 1), 0);
  const manualSections = sections
    .filter((section) => (section.source?.type ?? 'manual') === 'manual')
    .map((section) => ({ tag: section.tag, label: section.label.fr || section.tag }));

  const openEditor = (section: AdminBlogSection | null) => {
    setEditing(section);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => openEditor(null)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle section
        </Button>
      </div>

      <StatusMessage status={status} />

      {sections.length === 0 ? (
        <EmptyState
          title="Aucune section de blog"
          description="Créez une première section, puis ajoutez-y des articles PDF."
        />
      ) : (
        <div className="rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Section</TableHead>
                <TableHead>Contenu</TableHead>
                <TableHead>Articles</TableHead>
                <TableHead>État</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((section) => {
                const Icon = resolveIcon(section.icon);
                const source = section.source ?? { type: 'manual' };
                const count = articleCounts[section.tag] ?? 0;

                return (
                  <TableRow key={section.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="flex flex-col">
                          <span className="font-medium">{section.label.fr || section.tag}</span>
                          <span className="text-xs text-muted-foreground">
                            {section.label.en || '—'} · /blogs/{section.tag}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-sm text-muted-foreground">
                      {source.type === 'latest'
                        ? `${source.limit} plus récents de « ${source.fromTag} »`
                        : 'Articles propres'}
                    </TableCell>

                    <TableCell className="text-sm">
                      {source.type === 'latest' ? '—' : count}
                    </TableCell>

                    <TableCell>
                      {section.isActive ? (
                        <Badge variant="secondary">Visible</Badge>
                      ) : (
                        <Badge variant="outline">Masquée</Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-2">
                        {source.type !== 'latest' && (
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/blogs/${section.tag}`}>
                              <ExternalLink className="mr-2 h-4 w-4" />
                              Articles
                            </Link>
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditor(section)}
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Modifier
                        </Button>
                        <ConfirmButton
                          label="Supprimer"
                          title={`Supprimer « ${section.label.fr || section.tag} » ?`}
                          description="La section disparaîtra du menu et de la page /blogs. Ses articles doivent avoir été supprimés au préalable."
                          onConfirm={() => deleteBlogSection(section.tag)}
                          onDone={(result) => {
                            setStatus(result);
                            if (result.ok) router.refresh();
                          }}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <SectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        section={editing}
        nextOrder={nextOrder}
        manualSections={manualSections}
      />
    </div>
  );
}

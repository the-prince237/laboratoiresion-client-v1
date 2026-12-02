'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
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
import type { LocalizedText } from '@/lib/db/types';
import { deleteExamCategory } from './actions';

export type CategorySummary = {
  tag: string;
  label: LocalizedText;
  order: number;
  isActive: boolean;
  rowCount: number;
};

export function CategoriesTable({ categories }: { categories: CategorySummary[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  if (categories.length === 0) {
    return (
      <EmptyState
        title="Aucune catégorie d'examens"
        description="Créez une catégorie, définissez ses colonnes puis importez ses lignes depuis un CSV."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <StatusMessage status={status} />

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Catégorie</TableHead>
              <TableHead>Lignes</TableHead>
              <TableHead>Ordre</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.tag}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{category.label.fr || category.tag}</span>
                    <span className="text-xs text-muted-foreground">
                      {category.label.en || '—'} · /exams/{category.tag}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{category.rowCount}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{category.order}</TableCell>
                <TableCell>
                  {category.isActive ? (
                    <Badge variant="secondary">Visible</Badge>
                  ) : (
                    <Badge variant="outline">Masquée</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/exams/${category.tag}`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </Link>
                    </Button>
                    <ConfirmButton
                      label="Supprimer"
                      title={`Supprimer « ${category.label.fr || category.tag} » ?`}
                      description={`Les ${category.rowCount} ligne(s) d'examens de cette catégorie seront définitivement perdues. Exportez-les en CSV au préalable si besoin.`}
                      onConfirm={() => deleteExamCategory(category.tag)}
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

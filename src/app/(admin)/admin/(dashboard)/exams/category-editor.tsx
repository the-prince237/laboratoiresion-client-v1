'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { LocalizedField, StatusMessage } from '@/components/admin';
import { toCsv } from '@/lib/admin/csv';
import { cn } from '@/lib/utils';
import type { LocalizedText } from '@/lib/db/types';
import type { AdminExamCategory } from '@/lib/admin/repository';
import { parseExamCsv, saveExamCategory } from './actions';

type Column = { tag: string; label: LocalizedText; localized: boolean };
type Row = Record<string, LocalizedText>;

const ROWS_PER_PAGE = 40;

const DEFAULT_COLUMNS: Column[] = [
  { tag: 'code', label: { fr: 'Code', en: 'Code' }, localized: false },
  { tag: 'name', label: { fr: 'Libellé', en: 'Test Name' }, localized: true },
  { tag: 'unit_price', label: { fr: 'Prix Unitaire', en: 'Unit Price' }, localized: false },
  { tag: 'insurance_price', label: { fr: 'Prix Assurances', en: 'Insurance Price' }, localized: false },
  {
    tag: 'specimen',
    label: { fr: 'Spécimen ou Échantillon', en: 'Specimen' },
    localized: true,
  },
  { tag: 'delivery_time', label: { fr: 'Délai Rendu', en: 'Turnaround Time' }, localized: true },
];

type Draft = {
  tag: string;
  label: LocalizedText;
  description: LocalizedText;
  columns: Column[];
  rows: Row[];
  order: number;
  isActive: boolean;
};

function toDraft(category: AdminExamCategory | null, nextOrder: number): Draft {
  if (!category) {
    return {
      tag: '',
      label: { fr: '', en: '' },
      description: { fr: '', en: '' },
      columns: DEFAULT_COLUMNS.map((column) => ({ ...column, label: { ...column.label } })),
      rows: [],
      order: nextOrder,
      isActive: true,
    };
  }
  return {
    tag: category.tag,
    label: category.label,
    description: category.description ?? { fr: '', en: '' },
    columns: category.columns.map((column) => ({ ...column })),
    rows: category.rows.map((row) => ({ ...row })),
    order: category.order,
    isActive: category.isActive,
  };
}

function emptyRow(columns: Column[]): Row {
  return Object.fromEntries(columns.map((column) => [column.tag, { fr: '', en: '' }]));
}

export function CategoryEditor({
  category,
  nextOrder,
}: {
  category: AdminExamCategory | null;
  nextOrder: number;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(category, nextOrder));
  const [locale, setLocale] = useState<'fr' | 'en'>('fr');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  /** Indices des lignes correspondant à la recherche, pour n'afficher qu'une page à la fois. */
  const matchingIndexes = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const all = draft.rows.map((_, index) => index);
    if (!needle) return all;
    return all.filter((index) =>
      Object.values(draft.rows[index]).some((cell) =>
        `${cell.fr} ${cell.en}`.toLowerCase().includes(needle),
      ),
    );
  }, [draft.rows, search]);

  const pageCount = Math.max(1, Math.ceil(matchingIndexes.length / ROWS_PER_PAGE));
  const safePage = Math.min(page, pageCount - 1);
  const visibleIndexes = matchingIndexes.slice(
    safePage * ROWS_PER_PAGE,
    safePage * ROWS_PER_PAGE + ROWS_PER_PAGE,
  );

  const setCell = (rowIndex: number, column: Column, value: string) => {
    setDraft((current) => {
      const rows = [...current.rows];
      const row = { ...rows[rowIndex] };
      const cell = row[column.tag] ?? { fr: '', en: '' };
      // Une colonne non traduisible garde la même valeur dans les deux langues.
      row[column.tag] = column.localized ? { ...cell, [locale]: value } : { fr: value, en: value };
      rows[rowIndex] = row;
      return { ...current, rows };
    });
  };

  const exportCsv = () => {
    const header = draft.columns.map((column) => column.tag);
    const body = draft.rows.map((row) =>
      draft.columns.map((column) => row[column.tag]?.[locale] ?? row[column.tag]?.fr ?? ''),
    );
    const csv = toCsv([header, ...body]);
    const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${draft.tag || 'examens'}-${locale}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = (file: File) => {
    start(async () => {
      const text = await file.text();
      const result = await parseExamCsv(text, draft.columns, locale, draft.rows, importMode);
      setStatus({ ok: result.ok, message: result.message });
      if (result.ok) {
        setDraft((current) => ({ ...current, rows: result.rows }));
        setPage(0);
      }
      if (fileRef.current) fileRef.current.value = '';
    });
  };

  const submit = () =>
    start(async () => {
      const result = await saveExamCategory(draft, category?.tag);
      setStatus(result);
      if (result.ok) {
        router.replace(`/admin/exams/${draft.tag}`);
        router.refresh();
      }
    });

  return (
    <div className="flex flex-col gap-6">
      <StatusMessage status={status} />

      {/* Identité de la catégorie */}
      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Catégorie
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="cat-tag">
              Identifiant d&apos;URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="cat-tag"
              value={draft.tag}
              onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
              placeholder="blood_biochemistry"
            />
            <p className="text-xs text-muted-foreground">/exams/{draft.tag || '…'}</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cat-order">Ordre</Label>
            <Input
              id="cat-order"
              type="number"
              min={0}
              value={draft.order}
              onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
            />
          </div>
        </div>

        <LocalizedField
          label="Nom de la catégorie"
          required
          value={draft.label}
          onChange={(label) => setDraft({ ...draft, label })}
          placeholder={{ fr: 'Biochimie sanguine', en: 'Blood Biochemistry' }}
        />

        <LocalizedField
          label="Description"
          multiline
          value={draft.description}
          onChange={(description) => setDraft({ ...draft, description })}
          hint="Optionnelle, affichée sous le titre de la catégorie."
        />

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="cat-active">Catégorie visible</Label>
            <p className="text-xs text-muted-foreground">
              Décochez pour la retirer de /exams sans perdre ses lignes.
            </p>
          </div>
          <Switch
            id="cat-active"
            checked={draft.isActive}
            onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
          />
        </div>
      </section>

      {/* Colonnes */}
      <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Colonnes du tableau
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setDraft({
                ...draft,
                columns: [
                  ...draft.columns,
                  { tag: '', label: { fr: '', en: '' }, localized: true },
                ],
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une colonne
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {draft.columns.map((column, index) => (
            <div
              key={index}
              className="grid items-end gap-3 rounded-lg border p-3 md:grid-cols-[1fr_1fr_1fr_auto_auto]"
            >
              <div className="flex flex-col gap-1">
                <Label className="text-xs">Identifiant</Label>
                <Input
                  value={column.tag}
                  placeholder="unit_price"
                  onChange={(event) => {
                    const columns = [...draft.columns];
                    columns[index] = { ...column, tag: event.target.value };
                    setDraft({ ...draft, columns });
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-xs">En-tête (FR)</Label>
                <Input
                  value={column.label.fr}
                  onChange={(event) => {
                    const columns = [...draft.columns];
                    columns[index] = {
                      ...column,
                      label: { ...column.label, fr: event.target.value },
                    };
                    setDraft({ ...draft, columns });
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-xs">En-tête (EN)</Label>
                <Input
                  value={column.label.en}
                  onChange={(event) => {
                    const columns = [...draft.columns];
                    columns[index] = {
                      ...column,
                      label: { ...column.label, en: event.target.value },
                    };
                    setDraft({ ...draft, columns });
                  }}
                />
              </div>

              <div className="flex flex-col items-center gap-1">
                <Label className="text-xs" title="Valeurs différentes en FR et EN">
                  Traduisible
                </Label>
                <Switch
                  checked={column.localized}
                  onCheckedChange={(localized) => {
                    const columns = [...draft.columns];
                    columns[index] = { ...column, localized };
                    setDraft({ ...draft, columns });
                  }}
                />
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Retirer la colonne ${column.tag || index + 1}`}
                onClick={() =>
                  setDraft({
                    ...draft,
                    columns: draft.columns.filter((_, i) => i !== index),
                  })
                }
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          Une colonne non traduisible (code, prix) conserve la même valeur dans les deux langues.
        </p>
      </section>

      {/* Lignes */}
      <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Examens — {draft.rows.length} ligne{draft.rows.length > 1 ? 's' : ''}
          </h2>

          <div className="flex items-center gap-1 rounded-md border p-1">
            {(['fr', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  'rounded px-3 py-1 text-xs font-semibold uppercase transition-colors',
                  locale === code ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                )}
              >
                {code === 'fr' ? 'Français' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="Filtrer les lignes…"
            className="max-w-xs"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setDraft({ ...draft, rows: [...draft.rows, emptyRow(draft.columns)] });
              setSearch('');
              setPage(Math.ceil((draft.rows.length + 1) / ROWS_PER_PAGE) - 1);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une ligne
          </Button>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" />
              Exporter en CSV ({locale.toUpperCase()})
            </Button>

            <select
              value={importMode}
              onChange={(event) => setImportMode(event.target.value as 'replace' | 'append')}
              className="h-9 rounded-md border border-input bg-background px-2 text-xs"
              aria-label="Mode d'import"
            >
              <option value="replace">Import : remplacer tout</option>
              <option value="append">Import : compléter / traduire</option>
            </select>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) importCsv(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={pending}
            >
              <Upload className="mr-2 h-4 w-4" />
              Importer un CSV
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          L&apos;en-tête du CSV doit contenir les identifiants de colonnes :{' '}
          <code>{draft.columns.map((column) => column.tag).join(', ') || '—'}</code>. Le mode
          « compléter » rapproche les lignes sur la première colonne et n&apos;écrase que la langue
          affichée.
        </p>

        {draft.rows.length === 0 ? (
          <p className="rounded-md border border-dashed py-10 text-center text-sm text-muted-foreground">
            Aucune ligne. Ajoutez-en une ou importez un CSV.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="w-12 px-2 py-2 text-left text-xs font-semibold text-muted-foreground">
                      #
                    </th>
                    {draft.columns.map((column) => (
                      <th
                        key={column.tag}
                        className="px-2 py-2 text-left text-xs font-semibold text-muted-foreground"
                      >
                        {column.label[locale] || column.label.fr || column.tag}
                        {!column.localized && (
                          <span className="ml-1 font-normal opacity-60">(commun)</span>
                        )}
                      </th>
                    ))}
                    <th className="w-12" />
                  </tr>
                </thead>
                <tbody>
                  {visibleIndexes.map((rowIndex) => (
                    <tr key={rowIndex} className="border-t">
                      <td className="px-2 py-1 text-xs text-muted-foreground">{rowIndex + 1}</td>
                      {draft.columns.map((column) => (
                        <td key={column.tag} className="px-1 py-1">
                          <Input
                            className="h-8 min-w-32 text-sm"
                            value={
                              column.localized
                                ? (draft.rows[rowIndex]?.[column.tag]?.[locale] ?? '')
                                : (draft.rows[rowIndex]?.[column.tag]?.fr ?? '')
                            }
                            onChange={(event) => setCell(rowIndex, column, event.target.value)}
                          />
                        </td>
                      ))}
                      <td className="px-1 py-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Supprimer la ligne ${rowIndex + 1}`}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              rows: draft.rows.filter((_, i) => i !== rowIndex),
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Page {safePage + 1} / {pageCount} — {matchingIndexes.length} ligne
                  {matchingIndexes.length > 1 ? 's' : ''} affichée
                  {matchingIndexes.length > 1 ? 's' : ''}
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage === 0}
                    onClick={() => setPage(safePage - 1)}
                  >
                    Précédent
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= pageCount - 1}
                    onClick={() => setPage(safePage + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-muted/40 py-4 backdrop-blur">
        <Button type="button" onClick={submit} disabled={pending}>
          <Save className="mr-2 h-4 w-4" />
          {pending ? 'Enregistrement…' : 'Enregistrer la catégorie'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/admin/exams')}
          disabled={pending}
        >
          Retour à la liste
        </Button>
      </div>
    </div>
  );
}

'use server';

import { z } from 'zod';
import { getCollection } from '@/lib/db/collections';
import type { ExamCategoryDoc, ExamRowDoc, LocalizedText } from '@/lib/db/types';
import { requireAdminForAction } from '@/lib/auth/guard';
import { CACHE_TAGS } from '@/lib/content/tags';
import {
  actionFailed,
  actionOk,
  revalidateContent,
  runAction,
  type ActionResult,
} from '@/lib/admin/result';
import { examCategorySchema, firstIssueMessage } from '@/lib/admin/schemas';
import { detectDelimiter, parseCsv } from '@/lib/admin/csv';

export type ExamCategoryInput = z.input<typeof examCategorySchema>;

/**
 * Aligne les lignes sur les colonnes déclarées : supprime les clés orphelines,
 * complète les cellules manquantes et recopie le français dans l'anglais pour
 * les colonnes non traduisibles (codes, prix…).
 */
function normalizeRows(
  rows: Record<string, LocalizedText>[],
  columns: { tag: string; localized: boolean }[],
): ExamRowDoc[] {
  return rows.map((row) => {
    const normalized: ExamRowDoc = {};
    for (const column of columns) {
      const cell = row[column.tag] ?? { fr: '', en: '' };
      const fr = (cell.fr ?? '').trim();
      const en = column.localized ? (cell.en ?? '').trim() : fr;
      normalized[column.tag] = { fr, en };
    }
    return normalized;
  });
}

export async function saveExamCategory(
  input: ExamCategoryInput,
  originalTag?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = examCategorySchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const duplicateColumn = data.columns
      .map((column) => column.tag)
      .find((tag, index, all) => all.indexOf(tag) !== index);
    if (duplicateColumn) {
      return actionFailed(`La colonne « ${duplicateColumn} » est déclarée deux fois.`);
    }

    const categories = await getCollection('examCategories');
    const now = new Date();

    const clash = await categories.findOne({ tag: data.tag });
    if (clash && clash.tag !== originalTag) {
      return actionFailed(`Une catégorie utilise déjà l'identifiant « ${data.tag} ».`);
    }

    const fields: Omit<ExamCategoryDoc, '_id' | 'createdAt'> = {
      ...data,
      rows: normalizeRows(data.rows, data.columns),
      updatedAt: now,
    };

    if (originalTag) {
      const result = await categories.updateOne({ tag: originalTag }, { $set: fields });
      if (result.matchedCount === 0) return actionFailed('Catégorie introuvable.');
    } else {
      await categories.insertOne({ ...fields, createdAt: now } as ExamCategoryDoc);
    }

    revalidateContent(CACHE_TAGS.exams, '/admin/exams');
    return actionOk(
      `${originalTag ? 'Catégorie enregistrée' : 'Catégorie créée'} — ${fields.rows.length} ligne${
        fields.rows.length > 1 ? 's' : ''
      }.`,
    );
  });
}

export async function deleteExamCategory(tag: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const categories = await getCollection('examCategories');
    const result = await categories.deleteOne({ tag });
    if (result.deletedCount === 0) return actionFailed('Catégorie introuvable.');

    revalidateContent(CACHE_TAGS.exams, '/admin/exams');
    return actionOk('Catégorie supprimée.');
  });
}

export type CsvImportResult =
  | { ok: true; message: string; rows: ExamRowDoc[] }
  | { ok: false; message: string };

/**
 * Convertit un CSV en lignes d'examens, sans écrire en base : l'éditeur affiche
 * le résultat et l'utilisateur valide avec le bouton d'enregistrement habituel.
 * La première ligne du fichier doit porter les identifiants de colonnes.
 */
export async function parseExamCsv(
  csvText: string,
  columns: { tag: string; localized: boolean }[],
  locale: 'fr' | 'en',
  existingRows: Record<string, LocalizedText>[],
  mode: 'replace' | 'append',
): Promise<CsvImportResult> {
  try {
    await requireAdminForAction();

    const table = parseCsv(csvText, detectDelimiter(csvText));
    if (table.length < 2) {
      return { ok: false, message: 'Le fichier doit contenir un en-tête et au moins une ligne.' };
    }

    const header = table[0].map((cell) => cell.trim());
    const known = new Set(columns.map((column) => column.tag));
    const unknown = header.filter((name) => name !== '' && !known.has(name));
    if (unknown.length > 0) {
      return {
        ok: false,
        message: `Colonnes inconnues dans l'en-tête : ${unknown.join(', ')}. Attendu : ${[...known].join(', ')}.`,
      };
    }

    const imported: ExamRowDoc[] = table.slice(1).map((cells) => {
      const row: ExamRowDoc = {};
      for (const column of columns) {
        const index = header.indexOf(column.tag);
        const value = index >= 0 ? (cells[index] ?? '').trim() : '';
        row[column.tag] = column.localized
          ? { fr: locale === 'fr' ? value : '', en: locale === 'en' ? value : '' }
          : { fr: value, en: value };
      }
      return row;
    });

    if (mode === 'replace') {
      return {
        ok: true,
        rows: imported,
        message: `${imported.length} ligne${imported.length > 1 ? 's' : ''} importée${
          imported.length > 1 ? 's' : ''
        }. Enregistrez pour appliquer.`,
      };
    }

    // En mode « compléter », la première colonne sert de clé de rapprochement
    // pour fusionner les traductions sans dupliquer les lignes existantes.
    const keyColumn = columns[0]?.tag;
    const merged = existingRows.map((row) => ({ ...row }) as ExamRowDoc);
    let updated = 0;
    let added = 0;

    for (const row of imported) {
      const key = keyColumn ? row[keyColumn]?.fr : undefined;
      const target = key
        ? merged.find((candidate) => candidate[keyColumn!]?.fr === key)
        : undefined;

      if (target) {
        for (const column of columns) {
          const value = row[column.tag];
          const incoming = locale === 'fr' ? value.fr : value.en;
          if (incoming) {
            target[column.tag] = column.localized
              ? { ...target[column.tag], [locale]: incoming }
              : { fr: incoming, en: incoming };
          }
        }
        updated += 1;
      } else {
        merged.push(row);
        added += 1;
      }
    }

    return {
      ok: true,
      rows: merged,
      message: `${updated} ligne${updated > 1 ? 's' : ''} mise${
        updated > 1 ? 's' : ''
      } à jour, ${added} ajoutée${added > 1 ? 's' : ''}. Enregistrez pour appliquer.`,
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Import impossible.',
    };
  }
}

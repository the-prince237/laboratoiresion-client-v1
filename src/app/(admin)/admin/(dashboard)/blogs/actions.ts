'use server';

import { z } from 'zod';
import { getCollection } from '@/lib/db/collections';
import type { BlogArticleDoc, BlogSectionDoc } from '@/lib/db/types';
import { requireAdminForAction } from '@/lib/auth/guard';
import { CACHE_TAGS } from '@/lib/content/tags';
import { actionFailed, actionOk, revalidateContent, runAction, type ActionResult } from '@/lib/admin/result';
import { blogArticleSchema, blogSectionSchema, firstIssueMessage } from '@/lib/admin/schemas';

export type BlogSectionInput = z.input<typeof blogSectionSchema>;
export type BlogArticleInput = z.input<typeof blogArticleSchema>;

function refresh(): void {
  revalidateContent(CACHE_TAGS.blogs, '/admin/blogs');
}

/* --------------------------------- Sections --------------------------------- */

export async function saveBlogSection(
  input: BlogSectionInput,
  originalTag?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = blogSectionSchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const sections = await getCollection('blogSections');
    const now = new Date();

    // Le `tag` sert d'URL : il doit rester unique.
    const clash = await sections.findOne({ tag: data.tag });
    if (clash && clash.tag !== originalTag) {
      return actionFailed(`Une section utilise déjà l'identifiant « ${data.tag} ».`);
    }

    if (data.source.type === 'latest' && data.source.fromTag === data.tag) {
      return actionFailed('Une section dynamique ne peut pas se référencer elle-même.');
    }

    const fields: Omit<BlogSectionDoc, '_id' | 'createdAt'> = { ...data, updatedAt: now };

    if (originalTag) {
      const result = await sections.updateOne({ tag: originalTag }, { $set: fields });
      if (result.matchedCount === 0) return actionFailed('Section introuvable.');

      // Les articles référencent la section par son tag : on suit le renommage.
      if (originalTag !== data.tag) {
        const articles = await getCollection('blogArticles');
        await articles.updateMany(
          { sectionTag: originalTag },
          { $set: { sectionTag: data.tag, updatedAt: now } },
        );
        await sections.updateMany(
          { 'source.fromTag': originalTag },
          { $set: { 'source.fromTag': data.tag, updatedAt: now } },
        );
      }
    } else {
      await sections.insertOne({ ...fields, createdAt: now } as BlogSectionDoc);
    }

    refresh();
    return actionOk(originalTag ? 'Section enregistrée.' : 'Section créée.');
  });
}

export async function deleteBlogSection(tag: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const articles = await getCollection('blogArticles');
    const count = await articles.countDocuments({ sectionTag: tag });
    if (count > 0) {
      return actionFailed(
        `Cette section contient ${count} article${count > 1 ? 's' : ''}. Supprimez-les d'abord.`,
      );
    }

    const sections = await getCollection('blogSections');
    const dependents = await sections.countDocuments({ 'source.fromTag': tag });
    if (dependents > 0) {
      return actionFailed(
        `${dependents} section${dependents > 1 ? 's' : ''} dynamique${
          dependents > 1 ? 's' : ''
        } puise${dependents > 1 ? 'nt' : ''} ses articles ici. Modifiez-la d'abord.`,
      );
    }

    const result = await sections.deleteOne({ tag });
    if (result.deletedCount === 0) return actionFailed('Section introuvable.');

    refresh();
    return actionOk('Section supprimée.');
  });
}

/* --------------------------------- Articles --------------------------------- */

export async function saveBlogArticle(
  input: BlogArticleInput,
  original?: { sectionTag: string; tag: string },
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = blogArticleSchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const sections = await getCollection('blogSections');
    const section = await sections.findOne({ tag: data.sectionTag });
    if (!section) return actionFailed(`La section « ${data.sectionTag} » n'existe pas.`);
    if (section.source?.type === 'latest') {
      return actionFailed(
        'Cette section reprend automatiquement les articles d\'une autre section ; elle n\'accepte pas d\'article propre.',
      );
    }

    const articles = await getCollection('blogArticles');
    const now = new Date();

    const clash = await articles.findOne({ sectionTag: data.sectionTag, tag: data.tag });
    const isSame =
      original && clash && clash.sectionTag === original.sectionTag && clash.tag === original.tag;
    if (clash && !isSame) {
      return actionFailed(`Un article de cette section utilise déjà l'identifiant « ${data.tag} ».`);
    }

    const fields: Omit<BlogArticleDoc, '_id' | 'createdAt'> = { ...data, updatedAt: now };

    if (original) {
      const result = await articles.updateOne(
        { sectionTag: original.sectionTag, tag: original.tag },
        { $set: fields },
      );
      if (result.matchedCount === 0) return actionFailed('Article introuvable.');
    } else {
      await articles.insertOne({ ...fields, createdAt: now } as BlogArticleDoc);
    }

    revalidateContent(CACHE_TAGS.blogs, `/admin/blogs/${data.sectionTag}`);
    return actionOk(original ? 'Article enregistré.' : 'Article créé.');
  });
}

export async function deleteBlogArticle(sectionTag: string, tag: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const articles = await getCollection('blogArticles');
    const result = await articles.deleteOne({ sectionTag, tag });
    if (result.deletedCount === 0) return actionFailed('Article introuvable.');

    revalidateContent(CACHE_TAGS.blogs, `/admin/blogs/${sectionTag}`);
    return actionOk('Article supprimé.');
  });
}

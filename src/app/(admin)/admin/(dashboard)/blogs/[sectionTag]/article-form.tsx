'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { LocalizedField, MediaField, StatusMessage } from '@/components/admin';
import type { LocalizedNumber, LocalizedText } from '@/lib/db/types';
import type { AdminBlogArticle } from '@/lib/admin/repository';
import { saveBlogArticle } from '../actions';

type Draft = {
  tag: string;
  title: LocalizedText;
  resume: LocalizedText;
  timeToRead: LocalizedText;
  pdfPath: LocalizedText;
  pages: LocalizedNumber;
  image: string;
  number: number;
  date: string;
  isPublished: boolean;
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function toDraft(article: AdminBlogArticle | null, nextNumber: number): Draft {
  if (!article) {
    return {
      tag: '',
      title: { fr: '', en: '' },
      resume: { fr: '', en: '' },
      timeToRead: { fr: '5 min', en: '5 min' },
      pdfPath: { fr: '', en: '' },
      pages: { fr: 1, en: 1 },
      image: '',
      number: nextNumber,
      date: today(),
      isPublished: true,
    };
  }
  return {
    tag: article.tag,
    title: article.title,
    resume: article.resume,
    timeToRead: article.timeToRead,
    pdfPath: article.pdfPath,
    pages: article.pages,
    image: article.image,
    number: article.number,
    date: article.date,
    isPublished: article.isPublished,
  };
}

export type ArticleFormProps = {
  sectionTag: string;
  sectionLabel: string;
  article: AdminBlogArticle | null;
  nextNumber: number;
};

export function ArticleForm({ sectionTag, sectionLabel, article, nextNumber }: ArticleFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(article, nextNumber));
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      const result = await saveBlogArticle(
        { ...draft, sectionTag },
        article ? { sectionTag: article.sectionTag, tag: article.tag } : undefined,
      );
      setStatus(result);

      if (result.ok) {
        // L'identifiant fait partie de l'URL : on recale la page après création
        // ou renommage pour que le rechargement pointe au bon endroit.
        router.replace(`/admin/blogs/${sectionTag}/article/${draft.tag}`);
        router.refresh();
      }
    });

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <StatusMessage status={status} />

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Identification
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="article-tag">
              Identifiant d&apos;URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="article-tag"
              value={draft.tag}
              onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
              placeholder="numeration-formule-sanguine-nfs"
            />
            <p className="text-xs text-muted-foreground">
              /blogs/{sectionTag}/{draft.tag || '…'} — section : {sectionLabel}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="article-number">Numéro affiché</Label>
            <Input
              id="article-number"
              type="number"
              min={0}
              value={draft.number}
              onChange={(event) => setDraft({ ...draft, number: Number(event.target.value) })}
            />
            <p className="text-xs text-muted-foreground">Badge « N° » sur la vignette.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="article-date">Date de publication</Label>
            <Input
              id="article-date"
              type="date"
              value={draft.date}
              onChange={(event) => setDraft({ ...draft, date: event.target.value })}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border px-4">
            <div className="py-3">
              <Label htmlFor="article-published">Publié</Label>
              <p className="text-xs text-muted-foreground">Masqué du site si décoché.</p>
            </div>
            <Switch
              id="article-published"
              checked={draft.isPublished}
              onCheckedChange={(isPublished) => setDraft({ ...draft, isPublished })}
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Contenu éditorial
        </h2>

        <LocalizedField
          label="Titre"
          required
          value={draft.title}
          onChange={(title) => setDraft({ ...draft, title })}
        />

        <LocalizedField
          label="Résumé"
          multiline
          rows={4}
          value={draft.resume}
          onChange={(resume) => setDraft({ ...draft, resume })}
          hint="Affiché sur la vignette de l'article, limité à trois lignes."
        />

        <LocalizedField
          label="Temps de lecture"
          value={draft.timeToRead}
          onChange={(timeToRead) => setDraft({ ...draft, timeToRead })}
          placeholder={{ fr: '6 min', en: '6 min' }}
        />
      </section>

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Visuel et documents
        </h2>

        <MediaField
          label="Image de couverture"
          kind="image"
          preview
          value={draft.image}
          onChange={(image) => setDraft({ ...draft, image })}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <MediaField
            label="PDF — version française"
            kind="pdf"
            value={draft.pdfPath.fr}
            onChange={(fr) => setDraft({ ...draft, pdfPath: { ...draft.pdfPath, fr } })}
          />
          <MediaField
            label="PDF — version anglaise"
            kind="pdf"
            value={draft.pdfPath.en}
            onChange={(en) => setDraft({ ...draft, pdfPath: { ...draft.pdfPath, en } })}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="pages-fr">Nombre de pages (FR)</Label>
            <Input
              id="pages-fr"
              type="number"
              min={0}
              value={draft.pages.fr}
              onChange={(event) =>
                setDraft({ ...draft, pages: { ...draft.pages, fr: Number(event.target.value) } })
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pages-en">Nombre de pages (EN)</Label>
            <Input
              id="pages-en"
              type="number"
              min={0}
              value={draft.pages.en}
              onChange={(event) =>
                setDraft({ ...draft, pages: { ...draft.pages, en: Number(event.target.value) } })
              }
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={submit} disabled={pending}>
          <Save className="mr-2 h-4 w-4" />
          {pending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/admin/blogs/${sectionTag}`)}
          disabled={pending}
        >
          Retour à la liste
        </Button>
      </div>
    </div>
  );
}

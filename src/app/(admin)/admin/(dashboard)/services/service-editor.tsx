'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Plus, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  IconPicker,
  LocalizedField,
  MediaField,
  StatusMessage,
  StringListField,
} from '@/components/admin';
import type { LocalizedText } from '@/lib/db/types';
import type { AdminService } from '@/lib/admin/repository';
import { saveService } from './actions';

type Item = { title: LocalizedText; description: LocalizedText; image: string; link: string };
type Faq = { question: LocalizedText; answer: LocalizedText; icon: string };

type Draft = {
  tag: string;
  title: LocalizedText;
  description: LocalizedText;
  images: string[];
  content: {
    title: LocalizedText;
    description: LocalizedText;
    items: Item[];
    faq: Faq[];
  };
  order: number;
  isActive: boolean;
};

const emptyText = (): LocalizedText => ({ fr: '', en: '' });

function toDraft(service: AdminService | null, nextOrder: number): Draft {
  if (!service) {
    return {
      tag: '',
      title: emptyText(),
      description: emptyText(),
      images: [],
      content: { title: emptyText(), description: emptyText(), items: [], faq: [] },
      order: nextOrder,
      isActive: true,
    };
  }
  return {
    tag: service.tag,
    title: service.title,
    description: service.description,
    images: [...service.images],
    content: {
      title: service.content.title,
      description: service.content.description,
      items: service.content.items.map((item) => ({ ...item })),
      faq: service.content.faq.map((entry) => ({ ...entry })),
    },
    order: service.order,
    isActive: service.isActive,
  };
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function ServiceEditor({
  service,
  nextOrder,
}: {
  service: AdminService | null;
  nextOrder: number;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(service, nextOrder));
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const setContent = (changes: Partial<Draft['content']>) =>
    setDraft((current) => ({ ...current, content: { ...current.content, ...changes } }));

  const submit = () =>
    start(async () => {
      const result = await saveService(draft, service?.tag);
      setStatus(result);
      if (result.ok) {
        router.replace(`/admin/services/${draft.tag}`);
        router.refresh();
      }
    });

  return (
    <div className="flex flex-col gap-6">
      <StatusMessage status={status} />

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bandeau d&apos;en-tête
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="service-tag">
              Identifiant d&apos;URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="service-tag"
              value={draft.tag}
              onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
              placeholder="biological-analyses"
            />
            <p className="text-xs text-muted-foreground">
              /services/{draft.tag || '…'} — cet identifiant est utilisé par le menu et le pied de
              page du site.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="service-order">Ordre</Label>
            <Input
              id="service-order"
              type="number"
              min={0}
              value={draft.order}
              onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
            />
          </div>
        </div>

        <LocalizedField
          label="Titre du bandeau"
          required
          value={draft.title}
          onChange={(title) => setDraft({ ...draft, title })}
          hint="Encadrez un mot de ** pour le mettre en gras : Analyses **Biologiques**"
          placeholder={{ fr: 'Analyses **Biologiques**', en: '**Biological** Analyses' }}
        />

        <LocalizedField
          label="Accroche du bandeau"
          multiline
          rows={4}
          value={draft.description}
          onChange={(description) => setDraft({ ...draft, description })}
          hint="Le balisage ** est également accepté ici."
        />

        <StringListField
          label="Images du carrousel"
          values={draft.images}
          onChange={(images) => setDraft({ ...draft, images })}
          addLabel="Ajouter une image"
          placeholder="/api/files/… ou https://…"
          hint="Ces images défilent derrière le titre et alimentent aussi le carrousel de la page Examens."
        />
      </section>

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Section de contenu
        </h2>

        <LocalizedField
          label="Titre de la section"
          value={draft.content.title}
          onChange={(title) => setContent({ title })}
        />

        <LocalizedField
          label="Introduction"
          multiline
          rows={4}
          value={draft.content.description}
          onChange={(description) => setContent({ description })}
        />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Examens mis en avant ({draft.content.items.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setContent({
                items: [
                  ...draft.content.items,
                  { title: emptyText(), description: emptyText(), image: '', link: '' },
                ],
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une carte
          </Button>
        </div>

        {draft.content.items.map((item, index) => (
          <div key={index} className="flex flex-col gap-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Carte {index + 1}</span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Monter"
                  onClick={() => setContent({ items: move(draft.content.items, index, index - 1) })}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Descendre"
                  onClick={() => setContent({ items: move(draft.content.items, index, index + 1) })}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Retirer la carte"
                  onClick={() =>
                    setContent({ items: draft.content.items.filter((_, i) => i !== index) })
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <LocalizedField
              label="Titre"
              required
              value={item.title}
              onChange={(title) => {
                const items = [...draft.content.items];
                items[index] = { ...item, title };
                setContent({ items });
              }}
            />

            <LocalizedField
              label="Description"
              multiline
              rows={4}
              value={item.description}
              onChange={(description) => {
                const items = [...draft.content.items];
                items[index] = { ...item, description };
                setContent({ items });
              }}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <MediaField
                label="Image"
                kind="image"
                preview
                value={item.image}
                onChange={(image) => {
                  const items = [...draft.content.items];
                  items[index] = { ...item, image };
                  setContent({ items });
                }}
              />

              <div className="flex flex-col gap-2">
                <Label>Lien</Label>
                <Input
                  value={item.link}
                  placeholder="/exams/hematology"
                  onChange={(event) => {
                    const items = [...draft.content.items];
                    items[index] = { ...item, link: event.target.value };
                    setContent({ items });
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Chemin interne (/exams/…) ou <code>#</code> si la carte n&apos;est pas cliquable.
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Questions fréquentes ({draft.content.faq.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setContent({
                faq: [
                  ...draft.content.faq,
                  { question: emptyText(), answer: emptyText(), icon: 'calendar' },
                ],
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une question
          </Button>
        </div>

        {draft.content.faq.map((entry, index) => (
          <div key={index} className="flex flex-col gap-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Question {index + 1}</span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Monter"
                  onClick={() => setContent({ faq: move(draft.content.faq, index, index - 1) })}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Descendre"
                  onClick={() => setContent({ faq: move(draft.content.faq, index, index + 1) })}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Retirer la question"
                  onClick={() =>
                    setContent({ faq: draft.content.faq.filter((_, i) => i !== index) })
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <LocalizedField
              label="Question"
              required
              value={entry.question}
              onChange={(question) => {
                const faq = [...draft.content.faq];
                faq[index] = { ...entry, question };
                setContent({ faq });
              }}
            />

            <LocalizedField
              label="Réponse"
              multiline
              rows={4}
              value={entry.answer}
              onChange={(answer) => {
                const faq = [...draft.content.faq];
                faq[index] = { ...entry, answer };
                setContent({ faq });
              }}
            />

            <IconPicker
              value={entry.icon}
              onChange={(icon) => {
                const faq = [...draft.content.faq];
                faq[index] = { ...entry, icon };
                setContent({ faq });
              }}
            />
          </div>
        ))}
      </section>

      <div className="flex items-center justify-between rounded-xl border bg-background p-5">
        <div>
          <Label htmlFor="service-active">Service visible sur le site</Label>
          <p className="text-xs text-muted-foreground">
            Le menu et le pied de page pointent vers les services actifs.
          </p>
        </div>
        <Switch
          id="service-active"
          checked={draft.isActive}
          onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
        />
      </div>

      <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-muted/40 py-4 backdrop-blur">
        <Button type="button" onClick={submit} disabled={pending}>
          <Save className="mr-2 h-4 w-4" />
          {pending ? 'Enregistrement…' : 'Enregistrer le service'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/admin/services')}
          disabled={pending}
        >
          Retour à la liste
        </Button>
      </div>
    </div>
  );
}

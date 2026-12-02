'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IconPicker, LocalizedField, StatusMessage } from '@/components/admin';
import type { LocalizedText } from '@/lib/db/types';
import type { AdminBlogSection } from '@/lib/admin/repository';
import { saveBlogSection } from './actions';

type Draft = {
  tag: string;
  label: LocalizedText;
  icon: string;
  order: number;
  isActive: boolean;
  mode: 'manual' | 'latest';
  fromTag: string;
  limit: number;
};

function toDraft(section: AdminBlogSection | null, nextOrder: number): Draft {
  if (!section) {
    return {
      tag: '',
      label: { fr: '', en: '' },
      icon: 'newspaper',
      order: nextOrder,
      isActive: true,
      mode: 'manual',
      fromTag: '',
      limit: 6,
    };
  }
  const source = section.source ?? { type: 'manual' };
  return {
    tag: section.tag,
    label: section.label,
    icon: section.icon,
    order: section.order,
    isActive: section.isActive,
    mode: source.type,
    fromTag: source.type === 'latest' ? source.fromTag : '',
    limit: source.type === 'latest' ? source.limit : 6,
  };
}

export type SectionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: AdminBlogSection | null;
  nextOrder: number;
  /** Sections candidates comme source d'une section dynamique. */
  manualSections: { tag: string; label: string }[];
};

export function SectionDialog({
  open,
  onOpenChange,
  section,
  nextOrder,
  manualSections,
}: SectionDialogProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(section, nextOrder));
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  // Réinitialise le brouillon à chaque ouverture, pour refléter la ligne cliquée.
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const key = section?.id ?? 'new';
  if (open && openedFor !== key) {
    setOpenedFor(key);
    setDraft(toDraft(section, nextOrder));
    setStatus(null);
  }
  if (!open && openedFor !== null) setOpenedFor(null);

  const submit = () =>
    start(async () => {
      const result = await saveBlogSection(
        {
          tag: draft.tag,
          label: draft.label,
          icon: draft.icon,
          order: draft.order,
          isActive: draft.isActive,
          source:
            draft.mode === 'latest'
              ? { type: 'latest', fromTag: draft.fromTag, limit: draft.limit }
              : { type: 'manual' },
        },
        section?.tag,
      );
      setStatus(result);
      if (result.ok) {
        router.refresh();
        onOpenChange(false);
      }
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{section ? 'Modifier la section' : 'Nouvelle section de blog'}</DialogTitle>
          <DialogDescription>
            Une section regroupe des articles et apparaît dans le menu du site ainsi que sur
            /blogs.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          <StatusMessage status={status} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="section-tag">
                Identifiant d&apos;URL <span className="text-destructive">*</span>
              </Label>
              <Input
                id="section-tag"
                value={draft.tag}
                onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
                placeholder="quoi-de-neuf-sion"
              />
              <p className="text-xs text-muted-foreground">
                Visible dans l&apos;URL : /blogs/{draft.tag || '…'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="section-order">Ordre d&apos;affichage</Label>
              <Input
                id="section-order"
                type="number"
                min={0}
                value={draft.order}
                onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
              />
            </div>
          </div>

          <LocalizedField
            label="Titre de la section"
            required
            value={draft.label}
            onChange={(label) => setDraft({ ...draft, label })}
            placeholder={{ fr: 'Quoi de neuf SION ?', en: "What's New at SION?" }}
          />

          <IconPicker value={draft.icon} onChange={(icon) => setDraft({ ...draft, icon })} />

          <div className="flex flex-col gap-3 rounded-lg border p-4">
            <Label>Contenu de la section</Label>
            <div className="flex flex-col gap-2 text-sm">
              <label className="flex items-start gap-2">
                <input
                  type="radio"
                  name="mode"
                  className="mt-1"
                  checked={draft.mode === 'manual'}
                  onChange={() => setDraft({ ...draft, mode: 'manual' })}
                />
                <span>
                  <span className="font-medium">Articles propres</span>
                  <span className="block text-xs text-muted-foreground">
                    Vous ajoutez et ordonnez vous-même les articles de cette section.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2">
                <input
                  type="radio"
                  name="mode"
                  className="mt-1"
                  checked={draft.mode === 'latest'}
                  onChange={() => setDraft({ ...draft, mode: 'latest' })}
                />
                <span>
                  <span className="font-medium">Reprise automatique</span>
                  <span className="block text-xs text-muted-foreground">
                    Affiche les articles les plus récents d&apos;une autre section (ex. « Actualités
                    Médicales »).
                  </span>
                </span>
              </label>
            </div>

            {draft.mode === 'latest' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="section-from">Section source</Label>
                  <select
                    id="section-from"
                    value={draft.fromTag}
                    onChange={(event) => setDraft({ ...draft, fromTag: event.target.value })}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">— Choisir —</option>
                    {manualSections
                      .filter((candidate) => candidate.tag !== draft.tag)
                      .map((candidate) => (
                        <option key={candidate.tag} value={candidate.tag}>
                          {candidate.label} ({candidate.tag})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="section-limit">Nombre d&apos;articles</Label>
                  <Input
                    id="section-limit"
                    type="number"
                    min={1}
                    max={50}
                    value={draft.limit}
                    onChange={(event) => setDraft({ ...draft, limit: Number(event.target.value) })}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="section-active">Section visible sur le site</Label>
              <p className="text-xs text-muted-foreground">
                Décochez pour la retirer du site sans la supprimer.
              </p>
            </div>
            <Switch
              id="section-active"
              checked={draft.isActive}
              onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Annuler
          </Button>
          <Button type="button" onClick={submit} disabled={pending}>
            {pending ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

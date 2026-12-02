'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ConfirmButton,
  EmptyState,
  IconPicker,
  LocalizedField,
  MediaField,
  StatusMessage,
} from '@/components/admin';
import { resolveIcon } from '@/lib/icons/registry';
import type { LocalizedText } from '@/lib/db/types';
import type { AdminResearchUnit } from '@/lib/admin/repository';
import { deleteResearchUnit, saveResearchUnit } from './actions';

type Draft = {
  urlSlug: string;
  title: LocalizedText;
  short: LocalizedText;
  description: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  icon: string;
  order: number;
  isActive: boolean;
};

const emptyText = (): LocalizedText => ({ fr: '', en: '' });

function toDraft(unit: AdminResearchUnit | null, nextOrder: number): Draft {
  if (!unit) {
    return {
      urlSlug: '',
      title: emptyText(),
      short: emptyText(),
      description: emptyText(),
      image: '',
      imageAlt: emptyText(),
      icon: 'microscope',
      order: nextOrder,
      isActive: true,
    };
  }
  return {
    urlSlug: unit.urlSlug,
    title: unit.title,
    short: unit.short,
    description: unit.description,
    image: unit.image,
    imageAlt: unit.imageAlt,
    icon: unit.icon,
    order: unit.order,
    isActive: unit.isActive,
  };
}

export function ResearchManager({ units }: { units: AdminResearchUnit[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminResearchUnit | null>(null);
  const [open, setOpen] = useState(false);
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [dialogStatus, setDialogStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const nextOrder = units.reduce((max, unit) => Math.max(max, unit.order + 1), 0);
  const [draft, setDraft] = useState<Draft>(() => toDraft(null, nextOrder));

  const key = editing?.id ?? 'new';
  if (open && openedFor !== key) {
    setOpenedFor(key);
    setDraft(toDraft(editing, nextOrder));
    setDialogStatus(null);
  }
  if (!open && openedFor !== null) setOpenedFor(null);

  const openEditor = (unit: AdminResearchUnit | null) => {
    setEditing(unit);
    setOpen(true);
  };

  const submit = () =>
    start(async () => {
      const result = await saveResearchUnit(draft, editing?.urlSlug);
      setDialogStatus(result);
      if (result.ok) {
        setStatus(result);
        router.refresh();
        setOpen(false);
      }
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => openEditor(null)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle unité
        </Button>
      </div>

      <StatusMessage status={status} />

      {units.length === 0 ? (
        <EmptyState
          title="Aucune unité de recherche"
          description="Les unités alimentent la page /research et ses pages de détail."
        />
      ) : (
        <div className="rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unité</TableHead>
                <TableHead>Ordre</TableHead>
                <TableHead>État</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.map((unit) => {
                const Icon = resolveIcon(unit.icon);
                return (
                  <TableRow key={unit.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="flex flex-col">
                          <span className="font-medium">{unit.title.fr || unit.urlSlug}</span>
                          <span className="text-xs text-muted-foreground">
                            /research/{unit.urlSlug}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{unit.order}</TableCell>
                    <TableCell>
                      {unit.isActive ? (
                        <Badge variant="secondary">Visible</Badge>
                      ) : (
                        <Badge variant="outline">Masquée</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditor(unit)}
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Modifier
                        </Button>
                        <ConfirmButton
                          label="Supprimer"
                          title={`Supprimer « ${unit.title.fr || unit.urlSlug} » ?`}
                          description="La page /research/… ne sera plus accessible."
                          onConfirm={() => deleteResearchUnit(unit.urlSlug)}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Modifier l'unité de recherche" : 'Nouvelle unité de recherche'}
            </DialogTitle>
            <DialogDescription>
              Ces informations alimentent la carte sur /research et la page de détail.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            <StatusMessage status={dialogStatus} />

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="unit-slug">
                  Identifiant d&apos;URL <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="unit-slug"
                  value={draft.urlSlug}
                  onChange={(event) => setDraft({ ...draft, urlSlug: event.target.value })}
                  placeholder="bacteriologie-medicale"
                />
                <p className="text-xs text-muted-foreground">/research/{draft.urlSlug || '…'}</p>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="unit-order">Ordre</Label>
                <Input
                  id="unit-order"
                  type="number"
                  min={0}
                  value={draft.order}
                  onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
                />
              </div>
            </div>

            <LocalizedField
              label="Nom de l'unité"
              required
              value={draft.title}
              onChange={(title) => setDraft({ ...draft, title })}
            />

            <LocalizedField
              label="Résumé court"
              multiline
              rows={2}
              value={draft.short}
              onChange={(short) => setDraft({ ...draft, short })}
              hint="Une phrase, affichée sur la carte de la page /research."
            />

            <LocalizedField
              label="Description complète"
              multiline
              rows={6}
              value={draft.description}
              onChange={(description) => setDraft({ ...draft, description })}
            />

            <MediaField
              label="Image"
              kind="image"
              preview
              value={draft.image}
              onChange={(image) => setDraft({ ...draft, image })}
            />

            <LocalizedField
              label="Texte alternatif de l'image"
              value={draft.imageAlt}
              onChange={(imageAlt) => setDraft({ ...draft, imageAlt })}
              hint="Décrit l'image pour les lecteurs d'écran et le référencement."
            />

            <IconPicker value={draft.icon} onChange={(icon) => setDraft({ ...draft, icon })} />

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <Label htmlFor="unit-active">Unité visible</Label>
                <p className="text-xs text-muted-foreground">
                  Décochez pour la retirer de /research.
                </p>
              </div>
              <Switch
                id="unit-active"
                checked={draft.isActive}
                onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              Annuler
            </Button>
            <Button type="button" onClick={submit} disabled={pending}>
              {pending ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

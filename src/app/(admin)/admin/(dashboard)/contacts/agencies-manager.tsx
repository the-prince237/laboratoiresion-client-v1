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
  LocalizedField,
  LocalizedListField,
  StatusMessage,
  StringListField,
} from '@/components/admin';
import type { LocalizedText } from '@/lib/db/types';
import type { AdminAgency } from '@/lib/admin/repository';
import { deleteAgency, saveAgency } from './actions';

type Draft = {
  slug: string;
  city: string;
  name: string;
  address: LocalizedText;
  phones: string[];
  email: string;
  services: LocalizedText[];
  badges: LocalizedText[];
  hasCoordinates: boolean;
  lat: number;
  lng: number;
  order: number;
  isActive: boolean;
};

function toDraft(agency: AdminAgency | null, nextOrder: number): Draft {
  if (!agency) {
    return {
      slug: '',
      city: '',
      name: '',
      address: { fr: '', en: '' },
      phones: [''],
      email: '',
      services: [],
      badges: [],
      hasCoordinates: false,
      lat: 0,
      lng: 0,
      order: nextOrder,
      isActive: true,
    };
  }
  return {
    slug: agency.slug,
    city: agency.city,
    name: agency.name,
    address: agency.address,
    phones: agency.phones.length > 0 ? [...agency.phones] : [''],
    email: agency.email,
    services: agency.services.map((service) => ({ ...service })),
    badges: agency.badges.map((badge) => ({ ...badge })),
    hasCoordinates: Boolean(agency.coordinates),
    lat: agency.coordinates?.lat ?? 0,
    lng: agency.coordinates?.lng ?? 0,
    order: agency.order,
    isActive: agency.isActive,
  };
}

export function AgenciesManager({ agencies }: { agencies: AdminAgency[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminAgency | null>(null);
  const [open, setOpen] = useState(false);
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [dialogStatus, setDialogStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const nextOrder = agencies.reduce((max, agency) => Math.max(max, agency.order + 1), 0);
  const [draft, setDraft] = useState<Draft>(() => toDraft(null, nextOrder));

  const key = editing?.id ?? 'new';
  if (open && openedFor !== key) {
    setOpenedFor(key);
    setDraft(toDraft(editing, nextOrder));
    setDialogStatus(null);
  }
  if (!open && openedFor !== null) setOpenedFor(null);

  const submit = () =>
    start(async () => {
      const result = await saveAgency(
        {
          slug: draft.slug,
          city: draft.city,
          name: draft.name,
          address: draft.address,
          phones: draft.phones,
          email: draft.email,
          services: draft.services,
          badges: draft.badges,
          coordinates: draft.hasCoordinates ? { lat: draft.lat, lng: draft.lng } : null,
          order: draft.order,
          isActive: draft.isActive,
        },
        editing?.slug,
      );
      setDialogStatus(result);
      if (result.ok) {
        setStatus(result);
        router.refresh();
        setOpen(false);
      }
    });

  const cities = [...new Set(agencies.map((agency) => agency.city))];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle agence
        </Button>
      </div>

      <StatusMessage status={status} />

      {agencies.length === 0 ? (
        <EmptyState
          title="Aucune agence"
          description="Les agences sont regroupées par ville sur la page /our-agencies."
        />
      ) : (
        <div className="rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agence</TableHead>
                <TableHead>Ville</TableHead>
                <TableHead>Téléphones</TableHead>
                <TableHead>État</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agencies.map((agency) => (
                <TableRow key={agency.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{agency.name || agency.slug}</span>
                      <span className="text-xs text-muted-foreground">{agency.address.fr}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{agency.city}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {agency.phones.join(' · ') || '—'}
                  </TableCell>
                  <TableCell>
                    {agency.isActive ? (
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
                        onClick={() => {
                          setEditing(agency);
                          setOpen(true);
                        }}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </Button>
                      <ConfirmButton
                        label="Supprimer"
                        title={`Supprimer « ${agency.name || agency.slug} » ?`}
                        description="L'agence disparaîtra de la page /our-agencies."
                        onConfirm={() => deleteAgency(agency.slug)}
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
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier l'agence" : 'Nouvelle agence'}</DialogTitle>
            <DialogDescription>
              Les agences sont regroupées par ville, dans l&apos;ordre défini ci-dessous.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            <StatusMessage status={dialogStatus} />

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="agency-slug">
                  Identifiant <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="agency-slug"
                  value={draft.slug}
                  placeholder="yao-melen"
                  onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="agency-city">
                  Ville <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="agency-city"
                  value={draft.city}
                  list="agency-cities"
                  placeholder="Yaoundé"
                  onChange={(event) => setDraft({ ...draft, city: event.target.value })}
                />
                <datalist id="agency-cities">
                  {cities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="agency-order">Ordre</Label>
                <Input
                  id="agency-order"
                  type="number"
                  min={0}
                  value={draft.order}
                  onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="agency-name">
                Nom de l&apos;agence <span className="text-destructive">*</span>
              </Label>
              <Input
                id="agency-name"
                value={draft.name}
                placeholder="Laboratoire SION – Melen"
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </div>

            <LocalizedField
              label="Adresse"
              required
              multiline
              rows={2}
              value={draft.address}
              onChange={(address) => setDraft({ ...draft, address })}
            />

            <StringListField
              label="Numéros de téléphone"
              values={draft.phones}
              onChange={(phones) => setDraft({ ...draft, phones })}
              addLabel="Ajouter un numéro"
              placeholder="+237 658 557 918"
            />

            <div className="flex flex-col gap-2">
              <Label htmlFor="agency-email">Adresse e-mail</Label>
              <Input
                id="agency-email"
                type="email"
                value={draft.email}
                placeholder="contact@laboratoiresion.org"
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              />
            </div>

            <LocalizedListField
              label="Services disponibles"
              values={draft.services}
              onChange={(services) => setDraft({ ...draft, services })}
              addLabel="Ajouter un service"
              placeholder={{ fr: 'Analyses Biologiques', en: 'Biological Analyses' }}
            />

            <LocalizedListField
              label="Mentions mises en avant"
              values={draft.badges}
              onChange={(badges) => setDraft({ ...draft, badges })}
              addLabel="Ajouter une mention"
              placeholder={{ fr: 'Service 24h/24 – 7j/7', en: '24/7 Service' }}
              hint="Affichées comme étiquettes en haut de la carte de l'agence."
            />

            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="agency-coords">Coordonnées GPS</Label>
                  <p className="text-xs text-muted-foreground">
                    Optionnelles. L&apos;itinéraire utilise l&apos;adresse textuelle.
                  </p>
                </div>
                <Switch
                  id="agency-coords"
                  checked={draft.hasCoordinates}
                  onCheckedChange={(hasCoordinates) => setDraft({ ...draft, hasCoordinates })}
                />
              </div>

              {draft.hasCoordinates && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="agency-lat">Latitude</Label>
                    <Input
                      id="agency-lat"
                      type="number"
                      step="any"
                      value={draft.lat}
                      onChange={(event) => setDraft({ ...draft, lat: Number(event.target.value) })}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="agency-lng">Longitude</Label>
                    <Input
                      id="agency-lng"
                      type="number"
                      step="any"
                      value={draft.lng}
                      onChange={(event) => setDraft({ ...draft, lng: Number(event.target.value) })}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <Label htmlFor="agency-active">Agence visible</Label>
                <p className="text-xs text-muted-foreground">
                  Décochez pour la retirer du site sans la supprimer.
                </p>
              </div>
              <Switch
                id="agency-active"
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

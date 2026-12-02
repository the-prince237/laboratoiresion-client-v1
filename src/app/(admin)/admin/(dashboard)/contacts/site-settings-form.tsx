'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Plus, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IconPicker, LocalizedField, StatusMessage } from '@/components/admin';
import type { LocalizedText, SocialLinkDoc } from '@/lib/db/types';
import type { AdminSiteSettings } from '@/lib/admin/repository';
import { saveSiteSettings } from './actions';

type Social = Omit<SocialLinkDoc, 'description'> & { description: LocalizedText };

type Draft = {
  contact: {
    primaryPhone: string;
    secondaryPhone: string;
    whatsappPhone: string;
    email: string;
  };
  socials: Social[];
};

function toDraft(settings: AdminSiteSettings | null): Draft {
  return {
    contact: {
      primaryPhone: settings?.contact?.primaryPhone ?? '',
      secondaryPhone: settings?.contact?.secondaryPhone ?? '',
      whatsappPhone: settings?.contact?.whatsappPhone ?? '',
      email: settings?.contact?.email ?? '',
    },
    socials: (settings?.socials ?? []).map((social) => ({ ...social })),
  };
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function SiteSettingsForm({ settings }: { settings: AdminSiteSettings | null }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      // L'ordre affiché devient l'ordre enregistré.
      const payload = {
        ...draft,
        socials: draft.socials.map((social, index) => ({ ...social, order: index })),
      };
      const result = await saveSiteSettings(payload);
      setStatus(result);
      if (result.ok) router.refresh();
    });

  const setSocial = (index: number, changes: Partial<Social>) => {
    const socials = [...draft.socials];
    socials[index] = { ...socials[index], ...changes };
    setDraft({ ...draft, socials });
  };

  return (
    <div className="flex flex-col gap-6">
      <StatusMessage status={status} />

      <section className="flex flex-col gap-5 rounded-xl border bg-background p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Coordonnées générales
        </h2>
        <p className="text-xs text-muted-foreground">
          Ces coordonnées alimentent la section « Contacts » présente au bas de chaque page.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="primary-phone">Téléphone principal</Label>
            <Input
              id="primary-phone"
              value={draft.contact.primaryPhone}
              placeholder="+237 691 464 709"
              onChange={(event) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, primaryPhone: event.target.value },
                })
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="secondary-phone">Téléphone secondaire</Label>
            <Input
              id="secondary-phone"
              value={draft.contact.secondaryPhone}
              placeholder="+237 693 056 263"
              onChange={(event) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, secondaryPhone: event.target.value },
                })
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="whatsapp-phone">Numéro WhatsApp</Label>
            <Input
              id="whatsapp-phone"
              value={draft.contact.whatsappPhone}
              placeholder="+237 691 464 709"
              onChange={(event) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, whatsappPhone: event.target.value },
                })
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-email">Adresse e-mail</Label>
            <Input
              id="contact-email"
              type="email"
              value={draft.contact.email}
              placeholder="contact@laboratoiresion.org"
              onChange={(event) =>
                setDraft({ ...draft, contact: { ...draft.contact, email: event.target.value } })
              }
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Réseaux sociaux et liens ({draft.socials.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setDraft({
                ...draft,
                socials: [
                  ...draft.socials,
                  {
                    key: '',
                    name: '',
                    url: '',
                    icon: 'facebook',
                    description: { fr: '', en: '' },
                    gradient: 'from-blue-600 to-blue-500',
                    shadowColor: 'rgba(59, 130, 246, 0.5)',
                    showInContacts: true,
                    showInFooter: true,
                    order: draft.socials.length,
                  },
                ],
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un lien
          </Button>
        </div>

        {draft.socials.map((social, index) => (
          <div key={index} className="flex flex-col gap-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{social.name || `Lien ${index + 1}`}</span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Monter"
                  onClick={() => setDraft({ ...draft, socials: move(draft.socials, index, index - 1) })}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Descendre"
                  onClick={() => setDraft({ ...draft, socials: move(draft.socials, index, index + 1) })}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Retirer le lien"
                  onClick={() =>
                    setDraft({ ...draft, socials: draft.socials.filter((_, i) => i !== index) })
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label>Clé technique</Label>
                <Input
                  value={social.key}
                  placeholder="facebook"
                  onChange={(event) => setSocial(index, { key: event.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label>Nom affiché</Label>
                <Input
                  value={social.name}
                  placeholder="Facebook"
                  onChange={(event) => setSocial(index, { name: event.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label>Lien</Label>
                <Input
                  value={social.url}
                  placeholder="https://facebook.com/… ou mailto:…"
                  onChange={(event) => setSocial(index, { url: event.target.value })}
                />
              </div>
            </div>

            <LocalizedField
              label="Accroche"
              value={social.description}
              onChange={(description) => setSocial(index, { description })}
              hint="Phrase affichée sous le nom, sur la carte de la section Contacts."
            />

            <IconPicker value={social.icon} onChange={(icon) => setSocial(index, { icon })} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label>Dégradé (classes Tailwind)</Label>
                <Input
                  value={social.gradient}
                  placeholder="from-blue-600 to-blue-500"
                  onChange={(event) => setSocial(index, { gradient: event.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label>Couleur du halo</Label>
                <Input
                  value={social.shadowColor}
                  placeholder="rgba(59, 130, 246, 0.5)"
                  onChange={(event) => setSocial(index, { shadowColor: event.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                <Label>Afficher dans la section Contacts</Label>
                <Switch
                  checked={social.showInContacts}
                  onCheckedChange={(showInContacts) => setSocial(index, { showInContacts })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                <Label>Afficher dans le pied de page</Label>
                <Switch
                  checked={social.showInFooter}
                  onCheckedChange={(showInFooter) => setSocial(index, { showInFooter })}
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      <div>
        <Button type="button" onClick={submit} disabled={pending}>
          <Save className="mr-2 h-4 w-4" />
          {pending ? 'Enregistrement…' : 'Enregistrer les coordonnées'}
        </Button>
      </div>
    </div>
  );
}

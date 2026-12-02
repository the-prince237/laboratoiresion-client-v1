'use client';

import { useState } from 'react';
import { FolderOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MediaPicker } from './media-picker';
import type { MediaKind } from '@/lib/media/gridfs';

export type MediaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  kind?: MediaKind;
  hint?: string;
  /** Aperçu de l'image sous le champ. */
  preview?: boolean;
};

/**
 * Champ de chemin de média. Accepte aussi bien une URL externe qu'un fichier de
 * `/public` ou un fichier téléversé (`/api/files/…`), choisi via la bibliothèque.
 */
export function MediaField({
  label,
  value,
  onChange,
  kind,
  hint,
  preview = false,
}: MediaFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/api/files/… , /documents/fichier.pdf ou https://…"
        />
        <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
          <FolderOpen className="h-4 w-4" />
          <span className="ml-2 hidden sm:inline">Choisir</span>
        </Button>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onChange('')} aria-label="Vider le champ">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {preview && value && (
        // Aperçu interne à l'administration : pas d'optimisation next/image,
        // la valeur peut pointer vers n'importe quel domaine.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt=""
          className="h-28 w-auto max-w-full rounded-md border object-cover"
        />
      )}

      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        kind={kind}
        onSelect={(file) => onChange(file.url)}
      />
    </div>
  );
}

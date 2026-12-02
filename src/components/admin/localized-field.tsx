'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { LocalizedText } from '@/lib/db/types';

export type LocalizedFieldProps = {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  placeholder?: { fr?: string; en?: string };
};

/**
 * Saisie d'un texte bilingue : français et anglais côte à côte.
 * Le français est la langue de référence ; l'anglais retombe sur le français
 * à l'affichage lorsqu'il est laissé vide.
 */
export function LocalizedField({
  label,
  value,
  onChange,
  hint,
  multiline = false,
  rows = 3,
  required = false,
  placeholder,
}: LocalizedFieldProps) {
  const Field = multiline ? Textarea : Input;

  return (
    <div className="flex flex-col gap-2">
      <Label>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Français
          </span>
          <Field
            value={value.fr}
            rows={multiline ? rows : undefined}
            placeholder={placeholder?.fr}
            onChange={(event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) =>
              onChange({ ...value, fr: event.target.value })
            }
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            English
          </span>
          <Field
            value={value.en}
            rows={multiline ? rows : undefined}
            placeholder={placeholder?.en ?? 'Laisser vide pour reprendre le français'}
            onChange={(event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) =>
              onChange({ ...value, en: event.target.value })
            }
          />
        </div>
      </div>
    </div>
  );
}

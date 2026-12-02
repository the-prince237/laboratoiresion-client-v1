'use client';

import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { LocalizedText } from '@/lib/db/types';

export type LocalizedListFieldProps = {
  label: string;
  values: LocalizedText[];
  onChange: (values: LocalizedText[]) => void;
  addLabel?: string;
  hint?: string;
  placeholder?: { fr?: string; en?: string };
};

/** Liste d'étiquettes bilingues : services d'une agence, badges… */
export function LocalizedListField({
  label,
  values,
  onChange,
  addLabel = 'Ajouter',
  hint,
  placeholder,
}: LocalizedListFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      <div className="flex flex-col gap-2">
        {values.map((value, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={value.fr}
              placeholder={placeholder?.fr ?? 'Français'}
              onChange={(event) => {
                const next = [...values];
                next[index] = { ...value, fr: event.target.value };
                onChange(next);
              }}
            />
            <Input
              value={value.en}
              placeholder={placeholder?.en ?? 'English'}
              onChange={(event) => {
                const next = [...values];
                next[index] = { ...value, en: event.target.value };
                onChange(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Retirer l'entrée ${index + 1}`}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => onChange([...values, { fr: '', en: '' }])}
      >
        <Plus className="mr-2 h-4 w-4" />
        {addLabel}
      </Button>
    </div>
  );
}

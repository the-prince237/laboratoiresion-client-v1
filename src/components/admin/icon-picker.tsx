'use client';

import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ICON_NAMES, resolveIcon } from '@/lib/icons/registry';

export type IconPickerProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
};

/**
 * Les icônes sont stockées en base sous forme de nom (un composant React n'est
 * pas sérialisable). Ce sélecteur n'expose que les noms du registre.
 */
export function IconPicker({ label = 'Icône', value, onChange }: IconPickerProps) {
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? ICON_NAMES.filter((name) => name.includes(needle)) : ICON_NAMES;
  }, [query]);

  const Current = resolveIcon(value);

  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>

      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-background">
          <Current className="h-5 w-5" />
        </span>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Rechercher parmi ${ICON_NAMES.length} icônes — actuelle : ${value || 'aucune'}`}
        />
      </div>

      <div className="grid max-h-44 grid-cols-6 gap-1 overflow-y-auto rounded-md border bg-background p-2 sm:grid-cols-10">
        {visible.map((name) => {
          const Icon = resolveIcon(name);
          return (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={value === name}
              onClick={() => onChange(name)}
              className={cn(
                'flex h-9 items-center justify-center rounded-md border transition-colors',
                value === name
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-transparent hover:bg-muted',
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="col-span-full py-3 text-center text-xs text-muted-foreground">
            Aucune icône ne correspond à « {query} ».
          </p>
        )}
      </div>
    </div>
  );
}

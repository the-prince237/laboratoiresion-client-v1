'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export type ConfirmButtonProps = {
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<{ ok: boolean; message: string }>;
  onDone?: (result: { ok: boolean; message: string }) => void;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  icon?: boolean;
};

/** Bouton d'action destructive : demande toujours confirmation avant d'agir. */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel = 'Supprimer',
  onConfirm,
  onDone,
  variant = 'outline',
  size = 'sm',
  icon = true,
}: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={() => setOpen(true)}>
        {icon && <Trash2 className="h-4 w-4" />}
        <span className={icon ? 'ml-2' : undefined}>{label}</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const result = await onConfirm();
                  setOpen(false);
                  onDone?.(result);
                })
              }
            >
              {pending ? 'Suppression…' : confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

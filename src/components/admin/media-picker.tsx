'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { FileText, ImageIcon, RefreshCw, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { StatusMessage } from './status-message';
import { listMediaAction, uploadMediaAction } from '@/lib/admin/actions/media';
import type { MediaFile, MediaKind } from '@/lib/media/gridfs';
import { cn } from '@/lib/utils';

export type MediaPickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind?: MediaKind;
  onSelect: (file: MediaFile) => void;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

/** Bibliothèque de médias : parcourt GridFS et téléverse de nouveaux fichiers. */
export function MediaPicker({ open, onOpenChange, kind, onSelect }: MediaPickerProps) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [loading, startLoading] = useTransition();
  const [uploading, startUploading] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(
    (nextSearch: string) => {
      startLoading(async () => {
        const result = await listMediaAction({ kind, search: nextSearch });
        if (result.ok) {
          setFiles(result.files);
          setStatus(null);
        } else {
          setStatus({ ok: false, message: result.message });
        }
      });
    },
    [kind],
  );

  useEffect(() => {
    if (open) refresh(search);
    // Rechargé à l'ouverture uniquement ; la recherche a son propre bouton.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleUpload = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    startUploading(async () => {
      const result = await uploadMediaAction(formData);
      setStatus({ ok: result.ok, message: result.message });
      if (result.ok) {
        setFiles((current) => [result.file, ...current]);
        onSelect(result.file);
        onOpenChange(false);
      }
      if (inputRef.current) inputRef.current.value = '';
    });
  };

  const accept =
    kind === 'pdf' ? 'application/pdf' : kind === 'image' ? 'image/*' : 'application/pdf,image/*';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Bibliothèque de médias</DialogTitle>
          <DialogDescription>
            Les fichiers sont stockés dans MongoDB (GridFS) et servis par /api/files.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  refresh(search);
                }
              }}
              placeholder="Rechercher par nom de fichier"
              className="max-w-xs"
            />
            <Button type="button" variant="outline" onClick={() => refresh(search)} disabled={loading}>
              <RefreshCw className={cn('mr-2 h-4 w-4', loading && 'animate-spin')} />
              Actualiser
            </Button>

            <div className="ml-auto flex items-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handleUpload(file);
                }}
              />
              <Button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
              >
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? 'Téléversement…' : 'Téléverser'}
              </Button>
            </div>
          </div>

          <StatusMessage status={status} />

          {files.length === 0 ? (
            <p className="rounded-md border border-dashed py-10 text-center text-sm text-muted-foreground">
              {loading ? 'Chargement…' : 'Aucun fichier. Téléversez un PDF ou une image.'}
            </p>
          ) : (
            <ul className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
              {files.map((file) => (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(file);
                      onOpenChange(false);
                    }}
                    className="flex h-full w-full flex-col gap-2 rounded-lg border bg-background p-2 text-left transition-colors hover:border-primary hover:bg-primary/5"
                  >
                    <span className="flex h-24 items-center justify-center overflow-hidden rounded-md bg-muted">
                      {file.kind === 'image' ? (
                        // Image non optimisée : aperçu interne, hors du flux public.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={file.url}
                          alt={file.filename}
                          className="h-full w-full object-cover"
                        />
                      ) : file.kind === 'pdf' ? (
                        <FileText className="h-8 w-8 text-muted-foreground" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      )}
                    </span>
                    <span className="truncate text-xs font-medium" title={file.filename}>
                      {file.filename}
                    </span>
                    <span className="text-xs text-muted-foreground">{formatSize(file.length)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

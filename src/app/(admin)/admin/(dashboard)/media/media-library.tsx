'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Check, Copy, FileText, RefreshCw, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmButton, EmptyState, StatusMessage } from '@/components/admin';
import {
  deleteMediaAction,
  listMediaAction,
  uploadMediaAction,
} from '@/lib/admin/actions/media';
import type { MediaFile, MediaKind } from '@/lib/media/gridfs';
import { cn } from '@/lib/utils';

const FILTERS: { label: string; value: MediaKind | 'all' }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'Images', value: 'image' },
  { label: 'PDF', value: 'pdf' },
];

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

export function MediaLibrary({ initialFiles }: { initialFiles: MediaFile[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [filter, setFilter] = useState<MediaKind | 'all'>('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [uploading, startUploading] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback((kind: MediaKind | 'all', nextSearch: string) => {
    startLoading(async () => {
      const result = await listMediaAction({
        kind: kind === 'all' ? undefined : kind,
        search: nextSearch,
      });
      if (result.ok) setFiles(result.files);
      else setStatus({ ok: false, message: result.message });
    });
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleUpload = (fileList: FileList) => {
    startUploading(async () => {
      const results: string[] = [];
      let failed = 0;

      // Téléversement séquentiel : plus lisible en cas d'échec partiel.
      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append('file', file);
        const result = await uploadMediaAction(formData);
        if (result.ok) {
          setFiles((current) => [result.file, ...current]);
          results.push(result.file.filename);
        } else {
          failed += 1;
          results.push(`${file.name} : ${result.message}`);
        }
      }

      setStatus({
        ok: failed === 0,
        message:
          failed === 0
            ? `${results.length} fichier${results.length > 1 ? 's' : ''} téléversé${
                results.length > 1 ? 's' : ''
              }.`
            : results.join(' — '),
      });
      if (inputRef.current) inputRef.current.value = '';
    });
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
    } catch {
      setStatus({ ok: false, message: 'Copie impossible. Sélectionnez le chemin manuellement.' });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-md border p-1">
          {FILTERS.map((entry) => (
            <button
              key={entry.value}
              type="button"
              onClick={() => {
                setFilter(entry.value);
                refresh(entry.value, search);
              }}
              className={cn(
                'rounded px-3 py-1 text-xs font-semibold transition-colors',
                filter === entry.value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              refresh(filter, search);
            }
          }}
          placeholder="Rechercher par nom de fichier"
          className="max-w-xs"
        />

        <Button
          type="button"
          variant="outline"
          onClick={() => refresh(filter, search)}
          disabled={loading}
        >
          <RefreshCw className={cn('mr-2 h-4 w-4', loading && 'animate-spin')} />
          Actualiser
        </Button>

        <div className="ml-auto">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(event) => {
              if (event.target.files?.length) handleUpload(event.target.files);
            }}
          />
          <Button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <Upload className="mr-2 h-4 w-4" />
            {uploading ? 'Téléversement…' : 'Téléverser des fichiers'}
          </Button>
        </div>
      </div>

      <StatusMessage status={status} />

      {files.length === 0 ? (
        <EmptyState
          title="Aucun fichier"
          description="Téléversez les PDF d'articles et les images du site. Ils seront servis depuis /api/files."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((file) => (
            <li key={file.id} className="flex flex-col gap-3 rounded-xl border bg-background p-3">
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-32 items-center justify-center overflow-hidden rounded-lg bg-muted"
              >
                {file.kind === 'image' ? (
                  // Aperçu interne : pas d'optimisation next/image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.url} alt={file.filename} className="h-full w-full object-cover" />
                ) : (
                  <FileText className="h-10 w-10 text-muted-foreground" />
                )}
              </a>

              <div className="flex flex-col gap-0.5">
                <span className="truncate text-sm font-medium" title={file.filename}>
                  {file.filename}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatSize(file.length)} ·{' '}
                  {new Date(file.uploadedAt).toLocaleDateString('fr-FR')}
                </span>
                {file.uploadedBy && (
                  <span className="truncate text-xs text-muted-foreground">
                    par {file.uploadedBy}
                  </span>
                )}
              </div>

              <div className="mt-auto flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyUrl(file.url)}
                >
                  {copied === file.url ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span className="ml-2">{copied === file.url ? 'Copié' : 'Copier le lien'}</span>
                </Button>

                <ConfirmButton
                  label="Supprimer"
                  title={`Supprimer « ${file.filename} » ?`}
                  description="Le fichier sera retiré de la base. Tout contenu qui le référence affichera un lien mort."
                  onConfirm={() => deleteMediaAction(file.id)}
                  onDone={(result) => {
                    setStatus(result);
                    if (result.ok) setFiles((current) => current.filter((f) => f.id !== file.id));
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

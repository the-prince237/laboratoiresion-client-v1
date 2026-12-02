import { AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listMedia, MAX_UPLOAD_BYTES, type MediaFile } from '@/lib/media/gridfs';
import { MediaLibrary } from './media-library';

export const metadata = { title: 'Médias | Administration SION' };

export default async function MediaPage() {
  await requireAdmin();

  let files: MediaFile[] = [];
  let error: string | null = null;

  try {
    files = await listMedia({});
  } catch (cause) {
    error = cause instanceof Error ? cause.message : 'Lecture des médias impossible.';
  }

  return (
    <>
      <PageHeader
        title="Bibliothèque de médias"
        description={`PDF et images stockés dans MongoDB (GridFS) et servis par /api/files. ${
          MAX_UPLOAD_BYTES / 1024 / 1024
        } Mo maximum par fichier.`}
      />

      {error ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <MediaLibrary initialFiles={files} />
      )}
    </>
  );
}

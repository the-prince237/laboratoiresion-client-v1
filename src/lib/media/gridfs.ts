import { GridFSBucket, ObjectId, type GridFSFile } from 'mongodb';
import { Readable } from 'node:stream';
import { getDb, tryGetDb } from '@/lib/db/client';
import { MEDIA_BUCKET } from '@/lib/db/collections';

/**
 * Les PDF et images téléversés depuis l'administration vivent dans la base
 * MongoDB elle-même, via GridFS, et sont servis par `/api/files/<id>`.
 * Aucun service de stockage externe n'est donc nécessaire.
 */

export type MediaKind = 'image' | 'pdf' | 'other';

export type MediaFile = {
  id: string;
  filename: string;
  contentType: string;
  length: number;
  kind: MediaKind;
  uploadedAt: string;
  uploadedBy: string | null;
  /** Chemin à enregistrer dans le contenu et à utiliser dans `src` / `href`. */
  url: string;
};

const ALLOWED_CONTENT_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
  'application/pdf',
]);

/** Taille maximale d'un fichier téléversé (20 Mo), en-dessous de la limite des actions serveur. */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export function mediaUrl(id: string): string {
  return `/api/files/${id}`;
}

export function kindOfContentType(contentType: string): MediaKind {
  if (contentType === 'application/pdf') return 'pdf';
  if (contentType.startsWith('image/')) return 'image';
  return 'other';
}

async function bucket(strict = true): Promise<GridFSBucket | null> {
  const db = strict ? await getDb() : await tryGetDb();
  if (!db) return null;
  return new GridFSBucket(db, { bucketName: MEDIA_BUCKET });
}

function toMediaFile(file: GridFSFile): MediaFile {
  const contentType =
    (file.metadata?.contentType as string | undefined) ?? file.contentType ?? 'application/octet-stream';
  const id = file._id.toHexString();
  return {
    id,
    filename: file.filename,
    contentType,
    length: file.length,
    kind: kindOfContentType(contentType),
    uploadedAt: file.uploadDate.toISOString(),
    uploadedBy: (file.metadata?.uploadedBy as string | undefined) ?? null,
    url: mediaUrl(id),
  };
}

/** Nettoie un nom de fichier pour qu'il reste lisible et sans séparateur de chemin. */
export function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'fichier';
  return (
    base
      .normalize('NFKD')
      .replace(/[^\w.\- ]+/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 160) || 'fichier'
  );
}

export async function uploadMedia(
  file: File,
  options: { uploadedBy?: string | null } = {},
): Promise<MediaFile> {
  if (file.size === 0) {
    throw new Error('Le fichier est vide.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Fichier trop volumineux (${(file.size / 1024 / 1024).toFixed(1)} Mo). Maximum ${
        MAX_UPLOAD_BYTES / 1024 / 1024
      } Mo.`,
    );
  }

  const contentType = file.type || 'application/octet-stream';
  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    throw new Error(
      `Type de fichier non autorisé (${contentType}). Formats acceptés : PDF, JPEG, PNG, WebP, GIF, AVIF, SVG.`,
    );
  }

  const gridfs = await bucket();
  if (!gridfs) throw new Error('Base de données indisponible.');

  const filename = sanitizeFilename(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  const uploadStream = gridfs.openUploadStream(filename, {
    contentType,
    metadata: {
      contentType,
      kind: kindOfContentType(contentType),
      originalName: file.name,
      uploadedBy: options.uploadedBy ?? null,
    },
  });

  await new Promise<void>((resolve, reject) => {
    Readable.from(buffer).pipe(uploadStream).on('finish', resolve).on('error', reject);
  });

  const id = uploadStream.id as ObjectId;
  return {
    id: id.toHexString(),
    filename,
    contentType,
    length: file.size,
    kind: kindOfContentType(contentType),
    uploadedAt: new Date().toISOString(),
    uploadedBy: options.uploadedBy ?? null,
    url: mediaUrl(id.toHexString()),
  };
}

export async function listMedia(
  options: { kind?: MediaKind; search?: string; limit?: number } = {},
): Promise<MediaFile[]> {
  const gridfs = await bucket();
  if (!gridfs) return [];

  const filter: Record<string, unknown> = {};
  if (options.kind) filter['metadata.kind'] = options.kind;
  if (options.search?.trim()) {
    // Échappe les métacaractères pour que la recherche reste littérale.
    const escaped = options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.filename = { $regex: escaped, $options: 'i' };
  }

  const files = await gridfs
    .find(filter, { limit: options.limit ?? 200, sort: { uploadDate: -1 } })
    .toArray();

  return files.map(toMediaFile);
}

export async function findMedia(id: string): Promise<MediaFile | null> {
  if (!ObjectId.isValid(id)) return null;
  const gridfs = await bucket();
  if (!gridfs) return null;
  const [file] = await gridfs.find({ _id: new ObjectId(id) }, { limit: 1 }).toArray();
  return file ? toMediaFile(file) : null;
}

export async function deleteMedia(id: string): Promise<void> {
  if (!ObjectId.isValid(id)) throw new Error('Identifiant de fichier invalide.');
  const gridfs = await bucket();
  if (!gridfs) throw new Error('Base de données indisponible.');
  await gridfs.delete(new ObjectId(id));
}

/** Flux de lecture d'un fichier, pour la route `/api/files/<id>`. */
export async function openMediaDownload(
  id: string,
): Promise<{ file: GridFSFile; stream: Readable } | null> {
  if (!ObjectId.isValid(id)) return null;
  const gridfs = await bucket(false);
  if (!gridfs) return null;

  const objectId = new ObjectId(id);
  const [file] = await gridfs.find({ _id: objectId }, { limit: 1 }).toArray();
  if (!file) return null;

  return { file, stream: gridfs.openDownloadStream(objectId) };
}

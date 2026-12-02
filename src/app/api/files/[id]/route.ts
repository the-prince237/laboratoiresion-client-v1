import { NextResponse } from 'next/server';
import type { Readable } from 'node:stream';
import { openMediaDownload } from '@/lib/media/gridfs';

/**
 * Sert un fichier stocké dans GridFS. Route publique : les images et PDF du site
 * y sont référencés directement. L'identifiant est immuable, le contenu peut
 * donc être mis en cache agressivement.
 */

// GridFS nécessite le runtime Node.
export const runtime = 'nodejs';

function toWebStream(stream: Readable): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on('data', (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
      stream.on('end', () => controller.close());
      stream.on('error', (error) => controller.error(error));
    },
    cancel() {
      stream.destroy();
    },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let download: Awaited<ReturnType<typeof openMediaDownload>>;
  try {
    download = await openMediaDownload(id);
  } catch (error) {
    console.error('[api/files] lecture impossible :', error);
    return new NextResponse('Service de fichiers indisponible', { status: 503 });
  }

  if (!download) {
    return new NextResponse('Fichier introuvable', { status: 404 });
  }

  const { file, stream } = download;
  const contentType =
    (file.metadata?.contentType as string | undefined) ??
    file.contentType ??
    'application/octet-stream';
  const etag = `"${file._id.toHexString()}-${file.length}"`;

  if (request.headers.get('if-none-match') === etag) {
    stream.destroy();
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }

  return new NextResponse(toWebStream(stream), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(file.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: etag,
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getUploadsDir } from '@/app/api/upload/route';

const SAFE_FILENAME_REGEX = /^[a-f0-9-]{8,64}\.(jpg|jpeg|png|webp|avif|gif)$/i;

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    if (!filename || !SAFE_FILENAME_REGEX.test(filename)) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const uploadsDir = getUploadsDir();
    const safeBasename = path.basename(filename);
    const fullPath = path.join(/*turbopackIgnore: true*/ uploadsDir, safeBasename);

    // Ensure resolved path stays strictly inside uploadsDir
    const normalizedDir = path.resolve(/*turbopackIgnore: true*/ uploadsDir) + path.sep;
    if (!path.resolve(/*turbopackIgnore: true*/ fullPath).startsWith(normalizedDir)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const fileBuffer = await readFile(fullPath);
    const ext = path.extname(safeBasename).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${safeBasename}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}

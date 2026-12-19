import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const EXTENSION_MAP: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/gif': '.gif',
};

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export function getUploadsDir(): string {
  return process.env.UPLOADS_DIR
    ? path.resolve(/*turbopackIgnore: true*/ process.env.UPLOADS_DIR)
    : path.join(process.cwd(), 'public', 'uploads');
}

/**
 * Verifies binary file header signatures (magic bytes) to ensure uploaded payloads
 * match their declared image MIME type and cannot disguise HTML/SVG/script files.
 */
function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case 'image/gif': {
      const header = buffer.subarray(0, 6).toString('ascii');
      return header === 'GIF87a' || header === 'GIF89a';
    }
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'image/avif': {
      const box = buffer.subarray(4, 12).toString('ascii');
      return box.startsWith('ftyp') && (box.includes('avif') || box.includes('avis') || box.includes('mif1'));
    }
    default:
      return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Validate signed admin session
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized: Admin session required' },
        { status: 401 }
      );
    }

    // 2. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No valid image file uploaded under field "file"' },
        { status: 400 }
      );
    }

    // 3. Validate declared MIME type
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            'Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, GIF',
        },
        { status: 400 }
      );
    }

    // 4. Validate file size
    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 10MB' },
        { status: 400 }
      );
    }

    // 5. Read bytes & verify actual binary file magic signature
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!verifyImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          error:
            'Invalid image file content: binary signature does not match declared image format.',
        },
        { status: 400 }
      );
    }

    // 6. Generate safe UUID filename and persist to UPLOADS_DIR
    const extension = EXTENSION_MAP[file.type] || '.jpg';
    const filename = `${uuidv4()}${extension}`;
    const uploadsDir = getUploadsDir();
    await mkdir(uploadsDir, { recursive: true });

    const filePath = path.join(/*turbopackIgnore: true*/ uploadsDir, filename);
    await writeFile(filePath, buffer);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
      size: file.size,
    });
  } catch (error) {
    console.error('Image upload failed:', error);
    return NextResponse.json(
      { error: 'Internal server error while saving uploaded image' },
      { status: 500 }
    );
  }
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateSafeUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeFileName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 120);
}

export function validateUploadMetadata(input: {
  fileName: string;
  mimeType: string;
  fileSize?: number;
}): { valid: boolean; error?: string; sanitizedName?: string } {
  if (!input.fileName || input.fileName.trim().length < 2) {
    return { valid: false, error: 'Invalid file name.' };
  }
  if (!ALLOWED_MIME_TYPES.has(input.mimeType.toLowerCase())) {
    return { valid: false, error: 'Unsupported file type. Allowed: PDF, PNG, JPG, WEBP.' };
  }
  if (input.fileSize !== undefined && (input.fileSize <= 0 || input.fileSize > MAX_FILE_SIZE_BYTES)) {
    return { valid: false, error: 'File size must be between 1 byte and 5 MB.' };
  }
  return { valid: true, sanitizedName: sanitizeFileName(input.fileName) };
}

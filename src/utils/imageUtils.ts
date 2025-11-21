import type { Request } from 'express';

// Utility function to calculate the size of a Base64 string
export function getBase64Size(base64String: string): number {
  // eslint-disable-next-line no-nested-ternary
  const padding = base64String.endsWith('==') ? 2 : base64String.endsWith('=') ? 1 : 0;
  const sizeInBytes = (base64String.length * 3) / 4 - padding;
  return sizeInBytes / 1024; // Convert to KB
}

// Utility function to validate the size of a Base64 string
export function validateImageSize(
  base64String: string,
  maxSizeKB: number,
  req: Request
): void {
  const sizeInKB = getBase64Size(base64String);
  if (sizeInKB > maxSizeKB) {
    throw new Error(req.t('IMAGE_SIZE_EXCEEDED', { maxSizeKB }));
  }
}

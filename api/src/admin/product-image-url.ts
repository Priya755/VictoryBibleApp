import { BadRequestException } from '@nestjs/common';
import type { ImageProvider } from '../generated/prisma/client.js';
import type { ProductImageDto } from './admin.dto.js';

const PRODUCT_IMAGE_HOSTS: Record<ImageProvider, string[]> = {
  CLOUDINARY: ['res.cloudinary.com'],
  GOOGLE_DRIVE: ['drive.google.com', 'lh3.googleusercontent.com'],
  DROPBOX: ['dl.dropboxusercontent.com'],
};

const PRODUCT_IMAGE_HOST_LABELS: Record<ImageProvider, string> = {
  CLOUDINARY: 'Cloudinary (res.cloudinary.com)',
  GOOGLE_DRIVE: 'Google Drive direct image links',
  DROPBOX: 'Dropbox direct links (dl.dropboxusercontent.com)',
};

export function normalizeAndValidateProductImages(
  images: ProductImageDto[] | undefined,
): ProductImageDto[] {
  return (images ?? []).map((image) => {
    const label = PRODUCT_IMAGE_HOST_LABELS[image.provider];
    let url: URL;
    try {
      url = new URL(image.url.trim());
    } catch {
      throw new BadRequestException(`Image URL must be a valid ${label} URL`);
    }

    if (
      image.provider === 'GOOGLE_DRIVE' &&
      url.hostname === 'drive.google.com'
    ) {
      const fileId =
        url.pathname.match(/^\/file\/d\/([^/]+)\/view\/?$/)?.[1] ??
        (url.pathname === '/open' ? url.searchParams.get('id') : null);
      if (fileId) {
        url = new URL('https://drive.google.com/uc');
        url.searchParams.set('export', 'view');
        url.searchParams.set('id', fileId);
      } else if (url.pathname === '/uc' && url.searchParams.has('id')) {
        url.searchParams.set('export', 'view');
      }

      if (url.pathname !== '/uc' || !url.searchParams.has('id')) {
        throw new BadRequestException(
          'Use a Google Drive image link or a Google Drive sharing link to a single image',
        );
      }
    }

    if (
      url.protocol !== 'https:' ||
      !PRODUCT_IMAGE_HOSTS[image.provider].includes(url.hostname)
    ) {
      throw new BadRequestException(`Images must use a ${label} URL`);
    }

    return { ...image, url: url.toString() };
  });
}

import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from '@jest/globals';
import { ImageProvider } from '../generated/prisma/client.js';
import { normalizeAndValidateProductImages } from './product-image-url.js';

describe('normalizeAndValidateProductImages', () => {
  it('converts a Google Drive sharing link to a direct image URL', () => {
    expect(
      normalizeAndValidateProductImages([
        {
          provider: ImageProvider.GOOGLE_DRIVE,
          url: 'https://drive.google.com/file/d/file-id/view?usp=drive_link',
        },
      ]),
    ).toEqual([
      {
        provider: ImageProvider.GOOGLE_DRIVE,
        url: 'https://drive.google.com/uc?export=view&id=file-id',
      },
    ]);
  });

  it('rejects Google Drive pages that do not point to one image', () => {
    expect(() =>
      normalizeAndValidateProductImages([
        {
          provider: ImageProvider.GOOGLE_DRIVE,
          url: 'https://drive.google.com/drive/folders/folder-id',
        },
      ]),
    ).toThrow(BadRequestException);
  });

  it('keeps already direct image URLs', () => {
    const url = 'https://dl.dropboxusercontent.com/s/image-id/cover.jpg';
    expect(
      normalizeAndValidateProductImages([
        { provider: ImageProvider.DROPBOX, url },
      ]),
    ).toEqual([{ provider: ImageProvider.DROPBOX, url }]);
  });
});

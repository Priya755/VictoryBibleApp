import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it } from '@jest/globals';
import { ImageUploadService } from './image-upload.service.js';

describe('ImageUploadService', () => {
  it('explains how to configure Cloudinary when credentials are missing', () => {
    const config = new ConfigService({
      CLOUDINARY_CLOUD_NAME: '',
      CLOUDINARY_API_KEY: '',
      CLOUDINARY_API_SECRET: '',
    });
    const service = new ImageUploadService(config);

    expect(() => service.upload(Buffer.from('image'))).toThrow(
      ServiceUnavailableException,
    );
    expect(() => service.upload(Buffer.from('image'))).toThrow(
      /CLOUDINARY_CLOUD_NAME.*CLOUDINARY_API_KEY.*CLOUDINARY_API_SECRET.*restart the API/,
    );
  });
});

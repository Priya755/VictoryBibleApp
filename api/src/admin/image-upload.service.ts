import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class ImageUploadService {
  private readonly configured: boolean;

  constructor(config: ConfigService) {
    const cloudName = config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = config.get<string>('CLOUDINARY_API_SECRET');
    this.configured = Boolean(cloudName && apiKey && apiSecret);
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
  }

  upload(buffer: Buffer): Promise<{ imageUrl: string }> {
    if (!this.configured) {
      throw new ServiceUnavailableException(
        'Cloudinary image uploads are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in api/.env, then restart the API.',
      );
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'victory-bible', resource_type: 'image' },
        (error, result) => {
          if (error || !result) {
            reject(
              new ServiceUnavailableException(
                'Cloudinary could not store the image',
              ),
            );
            return;
          }
          resolve({ imageUrl: result.secure_url });
        },
      );
      uploadStream.end(buffer);
    });
  }
}

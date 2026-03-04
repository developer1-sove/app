import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class StorageService {
  private readonly supabase;

  constructor(private readonly configService: ConfigService) {
    this.supabase = createClient(
      this.configService.getOrThrow<string>('SUPABASE_URL'),
      this.configService.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
    );
  }

  async createSignedUploadUrl(path: string, bucket?: string) {
    const targetBucket = bucket ?? this.configService.get<string>('SUPABASE_STORAGE_BUCKET') ?? 'app1-images';
    const { data, error } = await this.supabase.storage
      .from(targetBucket)
      .createSignedUploadUrl(path);

    if (error || !data) {
      throw new BadRequestException(error?.message ?? 'Failed to create signed upload URL');
    }

    return {
      bucket: targetBucket,
      path,
      token: data.token,
      signedUrl: data.signedUrl,
    };
  }

  async createSignedReadUrl(path: string, expiresInSeconds = 300, bucket?: string) {
    const targetBucket = bucket ?? this.configService.get<string>('SUPABASE_STORAGE_BUCKET') ?? 'app1-images';
    const { data, error } = await this.supabase.storage
      .from(targetBucket)
      .createSignedUrl(path, expiresInSeconds);

    if (error || !data) {
      throw new BadRequestException(error?.message ?? 'Failed to create signed read URL');
    }

    return {
      bucket: targetBucket,
      path,
      expiresInSeconds,
      signedUrl: data.signedUrl,
    };
  }
}

import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { StorageService } from './storage.service';
import { CreateSignedUploadUrlDto } from './dto/create-signed-upload-url.dto';
import { SupabaseAuthGuard } from '../common/auth/supabase-auth.guard';

@Controller('storage')
@UseGuards(SupabaseAuthGuard)
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('signed-upload-url')
  createSignedUploadUrl(@Body() dto: CreateSignedUploadUrlDto) {
    return this.storageService.createSignedUploadUrl(dto.path, dto.bucket);
  }

  @Get('signed-read-url')
  createSignedReadUrl(
    @Query('path') path: string,
    @Query('bucket') bucket?: string,
    @Query('expiresInSeconds') expiresInSeconds?: string,
  ) {
    const expires = expiresInSeconds ? Number(expiresInSeconds) : 300;
    return this.storageService.createSignedReadUrl(path, expires, bucket);
  }
}

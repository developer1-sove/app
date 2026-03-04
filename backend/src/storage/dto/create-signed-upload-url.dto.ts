import { IsOptional, IsString } from 'class-validator';

export class CreateSignedUploadUrlDto {
  @IsString()
  path!: string;

  @IsString()
  @IsOptional()
  bucket?: string;
}

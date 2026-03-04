import { IsDateString, IsOptional, IsString, MinLength } from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @MinLength(2)
  displayName!: string;

  @IsString()
  workspaceId!: string;

  @IsString()
  @IsOptional()
  anonymousCode?: string;

  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @IsString()
  @IsOptional()
  contact?: string;

  @IsString()
  @IsOptional()
  ownerProfessionalId?: string;
}

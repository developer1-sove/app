import { IsDateString, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCaseDto {
  @IsString()
  patientId!: string;

  @IsString()
  templateId!: string;

  @IsString()
  @IsOptional()
  professionalId?: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;
}

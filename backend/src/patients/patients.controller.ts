import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { SupabaseAuthGuard } from '../common/auth/supabase-auth.guard';

@Controller('patients')
@UseGuards(SupabaseAuthGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  list(@Query('workspaceId') workspaceId: string) {
    return this.patientsService.listByWorkspace(workspaceId);
  }

  @Post()
  create(@Body() dto: CreatePatientDto) {
    return this.patientsService.create(dto);
  }
}

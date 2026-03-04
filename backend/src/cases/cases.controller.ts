import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CasesService } from './cases.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { SupabaseAuthGuard } from '../common/auth/supabase-auth.guard';

@Controller('cases')
@UseGuards(SupabaseAuthGuard)
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get()
  list(@Query('patientId') patientId: string) {
    return this.casesService.listByPatient(patientId);
  }

  @Post()
  create(@Body() dto: CreateCaseDto) {
    return this.casesService.create(dto);
  }
}

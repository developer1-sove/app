import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCaseDto } from './dto/create-case.dto';

@Injectable()
export class CasesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByPatient(patientId: string) {
    return this.prisma.case.findMany({
      where: { patientId },
      include: {
        sessions: {
          orderBy: { date: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateCaseDto) {
    return this.prisma.case.create({
      data: {
        patientId: dto.patientId,
        templateId: dto.templateId,
        professionalId: dto.professionalId,
        name: dto.name,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
      },
    });
  }
}

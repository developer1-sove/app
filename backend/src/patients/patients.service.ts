import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  async listByWorkspace(workspaceId: string) {
    return this.prisma.patient.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreatePatientDto) {
    return this.prisma.patient.create({
      data: {
        displayName: dto.displayName,
        workspaceId: dto.workspaceId,
        anonymousCode: dto.anonymousCode,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : null,
        contact: dto.contact,
        ownerProfessionalId: dto.ownerProfessionalId,
      },
    });
  }
}

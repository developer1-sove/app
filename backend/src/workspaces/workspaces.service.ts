import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { WorkspaceRole } from '../common/enums/role.enum';

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByUser(supabaseAuthId: string) {
    const user = await this.prisma.user.findUnique({
      where: { supabaseAuthId },
    });
    if (!user) {
      return [];
    }

    return this.prisma.workspaceMember.findMany({
      where: { userId: user.id },
      include: { workspace: true },
    });
  }

  async create(supabaseAuthId: string, dto: CreateWorkspaceDto, email?: string) {
    const owner = await this.prisma.user.upsert({
      where: { supabaseAuthId },
      create: {
        supabaseAuthId,
        email: email ?? `${supabaseAuthId}@placeholder.local`,
        fullName: 'Workspace Owner',
      },
      update: email ? { email } : {},
    });

    return this.prisma.workspace.create({
      data: {
        name: dto.name,
        specialty: dto.specialty,
        taxId: dto.taxId,
        members: {
          create: {
            userId: owner.id,
            role: WorkspaceRole.ADMIN,
          },
        },
      },
      include: {
        members: true,
      },
    });
  }
}

import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ADMIN_WORKSPACE_ROLES, WorkspaceRole } from '../common/enums/role.enum';

const WorkspaceAccessErrorCode = {
  AccessDenied: 'WORKSPACE_ACCESS_DENIED',
  AdminRequired: 'WORKSPACE_ADMIN_REQUIRED',
} as const;

@Injectable()
export class WorkspaceAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async requireMembership(workspaceId: string, supabaseAuthId: string) {
    const user = await this.prisma.user.findUnique({
      where: { supabaseAuthId },
    });
    if (!user) {
      throw new ForbiddenException({
        code: WorkspaceAccessErrorCode.AccessDenied,
        message: 'Acesso negado ao workspace.',
      });
    }

    const membership = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: user.id,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException({
        code: WorkspaceAccessErrorCode.AccessDenied,
        message: 'Acesso negado ao workspace.',
      });
    }

    return { user, membership };
  }

  async requireAdmin(workspaceId: string, supabaseAuthId: string) {
    const { user, membership } = await this.requireMembership(workspaceId, supabaseAuthId);

    if (!ADMIN_WORKSPACE_ROLES.includes(membership.role as WorkspaceRole)) {
      throw new ForbiddenException({
        code: WorkspaceAccessErrorCode.AdminRequired,
        message: 'Apenas admin pode executar esta ação.',
      });
    }

    return { user, membership };
  }
}

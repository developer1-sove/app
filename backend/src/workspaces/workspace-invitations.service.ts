import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { WorkspaceRole } from '../common/enums/role.enum';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { WorkspaceAccessService } from './workspace-access.service';

const InvitationStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  EXPIRED: 'EXPIRED',
} as const;

const InvitationCode = {
  Created: 'INVITATION_CREATED',
  Accepted: 'INVITATION_ACCEPTED',
  AuthEmailRequired: 'INVITATION_AUTH_EMAIL_REQUIRED',
  NotFound: 'INVITATION_NOT_FOUND',
  NotPending: 'INVITATION_NOT_PENDING',
  EmailMismatch: 'INVITATION_EMAIL_MISMATCH',
  Expired: 'INVITATION_EXPIRED',
} as const;

@Injectable()
export class WorkspaceInvitationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaceAccessService: WorkspaceAccessService,
  ) {}

  async createInvitation(
    workspaceId: string,
    inviterSupabaseAuthId: string,
    dto: CreateInvitationDto,
  ) {
    const inviteeEmail = dto.email.trim().toLowerCase();
    const { user: inviter } = await this.workspaceAccessService.requireAdmin(
      workspaceId,
      inviterSupabaseAuthId,
    );

    if (inviter.email.trim().toLowerCase() === inviteeEmail) {
      throw new BadRequestException('Você já pertence a este workspace.');
    }

    await this.prisma.workspaceInvitation.updateMany({
      where: {
        workspaceId,
        inviteeEmail,
        status: InvitationStatus.PENDING,
      },
      data: {
        status: InvitationStatus.EXPIRED,
      },
    });

    const expiresInDays = dto.expiresInDays ?? 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const invitation = await this.prisma.workspaceInvitation.create({
      data: {
        workspaceId,
        inviterUserId: inviter.id,
        inviteeEmail,
        role: dto.role ?? WorkspaceRole.PROFESSIONAL,
        token: randomUUID(),
        status: InvitationStatus.PENDING,
        expiresAt,
      },
    });

    return {
      code: InvitationCode.Created,
      message: 'Convite criado com sucesso.',
      id: invitation.id,
      workspaceId: invitation.workspaceId,
      email: invitation.inviteeEmail,
      role: invitation.role,
      status: invitation.status,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
    };
  }

  async listInvitations(workspaceId: string, requesterSupabaseAuthId: string) {
    await this.workspaceAccessService.requireAdmin(workspaceId, requesterSupabaseAuthId);

    const invitations = await this.prisma.workspaceInvitation.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return invitations.map((invitation) => ({
      id: invitation.id,
      workspaceId: invitation.workspaceId,
      email: invitation.inviteeEmail,
      role: invitation.role,
      status: invitation.status,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
      createdAt: invitation.createdAt,
      acceptedAt: invitation.acceptedAt,
    }));
  }

  async acceptInvitation(token: string, supabaseAuthId: string, userEmail?: string) {
    if (!userEmail) {
      throw new ForbiddenException({
        code: InvitationCode.AuthEmailRequired,
        message: 'Não foi possível validar o e-mail do usuário autenticado.',
      });
    }

    const normalizedUserEmail = userEmail.trim().toLowerCase();
    const invitation = await this.prisma.workspaceInvitation.findUnique({
      where: { token },
    });

    if (!invitation) {
      throw new NotFoundException({
        code: InvitationCode.NotFound,
        message: 'Convite não encontrado.',
      });
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException({
        code: InvitationCode.NotPending,
        message: 'Convite não está pendente.',
      });
    }

    if (invitation.inviteeEmail !== normalizedUserEmail) {
      throw new ForbiddenException({
        code: InvitationCode.EmailMismatch,
        message: 'Este convite pertence a outro e-mail.',
      });
    }

    const now = new Date();
    if (invitation.expiresAt <= now) {
      await this.prisma.workspaceInvitation.update({
        where: { id: invitation.id },
        data: { status: InvitationStatus.EXPIRED },
      });
      throw new BadRequestException({
        code: InvitationCode.Expired,
        message: 'Convite expirado.',
      });
    }

    const invitee = await this.prisma.user.upsert({
      where: { supabaseAuthId },
      create: {
        supabaseAuthId,
        email: normalizedUserEmail,
        fullName: normalizedUserEmail,
      },
      update: { email: normalizedUserEmail },
    });

    await this.prisma.$transaction([
      this.prisma.workspaceInvitation.update({
        where: { id: invitation.id },
        data: {
          status: InvitationStatus.ACCEPTED,
          acceptedAt: now,
          acceptedByUserId: invitee.id,
        },
      }),
      this.prisma.workspaceMember.upsert({
        where: {
          workspaceId_userId: {
            workspaceId: invitation.workspaceId,
            userId: invitee.id,
          },
        },
        create: {
          workspaceId: invitation.workspaceId,
          userId: invitee.id,
          role: invitation.role as WorkspaceRole,
        },
        update: {
          role: invitation.role as WorkspaceRole,
        },
      }),
    ]);

    return {
      code: InvitationCode.Accepted,
      message: 'Convite aceito com sucesso.',
      workspaceId: invitation.workspaceId,
      role: invitation.role,
      status: InvitationStatus.ACCEPTED,
    };
  }

}

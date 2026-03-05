import { CanActivate, ExecutionContext, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { SupabaseAuthGuard } from '../src/common/auth/supabase-auth.guard';
import { WorkspaceRole } from '../src/common/enums/role.enum';
import { PrismaService } from '../src/prisma/prisma.service';
import { WorkspaceAccessService } from '../src/workspaces/workspace-access.service';
import { WorkspaceInvitationsService } from '../src/workspaces/workspace-invitations.service';
import { WorkspacesController } from '../src/workspaces/workspaces.controller';
import { WorkspacesService } from '../src/workspaces/workspaces.service';

type SeedUser = {
  id: string;
  supabaseAuthId: string;
  email: string;
  fullName: string;
};

type SeedWorkspace = {
  id: string;
  name: string;
  specialty: string | null;
  taxId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type SeedMembership = {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: Date;
};

type SeedInvitation = {
  id: string;
  workspaceId: string;
  inviterUserId: string;
  inviteeEmail: string;
  role: WorkspaceRole;
  token: string;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
  expiresAt: Date;
  acceptedAt?: Date;
  acceptedByUserId?: string;
};

class TestSupabaseAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: { id: string; email: string };
    }>();
    const token = request.headers.authorization?.replace('Bearer ', '');
    const usersByToken: Record<string, { id: string; email: string }> = {
      'admin-token': { id: 'auth-admin', email: 'admin@clinica.com' },
      'pro-token': { id: 'auth-pro', email: 'pro@clinica.com' },
      'viewer-token': { id: 'auth-viewer', email: 'viewer@clinica.com' },
    };

    const user = token ? usersByToken[token] : undefined;
    if (!user) {
      return false;
    }

    request.user = user;
    return true;
  }
}

describe('Phase 1 E2E - cadastro/login -> workspace -> convite -> aceite -> enforcement', () => {
  const apiPrefix = '/api/v1';
  let app: INestApplication<App>;
  let invitationCount = 0;
  let workspaceCount = 0;
  let userCount = 0;
  let membershipCount = 0;
  const users: SeedUser[] = [];
  const workspaces: SeedWorkspace[] = [];
  const memberships: SeedMembership[] = [];
  const invitations: SeedInvitation[] = [];

  const prismaMock = {
    user: {
      findUnique: jest.fn(
        async ({
          where: {
            supabaseAuthId,
          },
        }: {
          where: { supabaseAuthId: string };
        }) => users.find((user) => user.supabaseAuthId === supabaseAuthId) ?? null,
      ),
      upsert: jest.fn(
        async ({
          where: {
            supabaseAuthId,
          },
          create,
          update,
        }: {
          where: { supabaseAuthId: string };
          create: { supabaseAuthId: string; email: string; fullName: string };
          update: { email?: string; fullName?: string };
        }) => {
          const existing = users.find((user) => user.supabaseAuthId === supabaseAuthId);
          if (existing) {
            existing.email = update.email ?? existing.email;
            existing.fullName = update.fullName ?? existing.fullName;
            return existing;
          }

          const created: SeedUser = {
            id: `user-${++userCount}`,
            supabaseAuthId: create.supabaseAuthId,
            email: create.email,
            fullName: create.fullName,
          };
          users.push(created);
          return created;
        },
      ),
    },
    workspace: {
      create: jest.fn(
        async ({
          data,
        }: {
          data: {
            name: string;
            specialty: string | null;
            taxId: string | null;
            members: { create: { userId: string; role: WorkspaceRole } };
          };
        }) => {
          const workspace: SeedWorkspace = {
            id: `workspace-${++workspaceCount}`,
            name: data.name,
            specialty: data.specialty,
            taxId: data.taxId,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          workspaces.push(workspace);

          memberships.push({
            id: `member-${++membershipCount}`,
            workspaceId: workspace.id,
            userId: data.members.create.userId,
            role: data.members.create.role,
            createdAt: new Date(),
          });

          return {
            ...workspace,
            members: memberships.filter((member) => member.workspaceId === workspace.id),
          };
        },
      ),
    },
    workspaceMember: {
      findMany: jest.fn(
        async ({
          where: { userId },
        }: {
          where: { userId: string };
        }) =>
          memberships
            .filter((membership) => membership.userId === userId)
            .map((membership) => ({
              ...membership,
              workspace: workspaces.find((workspace) => workspace.id === membership.workspaceId),
            })),
      ),
      findUnique: jest.fn(
        async ({
          where: {
            workspaceId_userId: { workspaceId, userId },
          },
        }: {
          where: { workspaceId_userId: { workspaceId: string; userId: string } };
        }) =>
          memberships.find(
            (membership) =>
              membership.workspaceId === workspaceId && membership.userId === userId,
          ) ?? null,
      ),
      upsert: jest.fn(
        async ({
          where: {
            workspaceId_userId: { workspaceId, userId },
          },
          create,
          update,
        }: {
          where: { workspaceId_userId: { workspaceId: string; userId: string } };
          create: { workspaceId: string; userId: string; role: WorkspaceRole };
          update: { role: WorkspaceRole };
        }) => {
          const existing = memberships.find(
            (membership) =>
              membership.workspaceId === workspaceId && membership.userId === userId,
          );
          if (existing) {
            existing.role = update.role;
            return existing;
          }

          const created: SeedMembership = {
            id: `member-${++membershipCount}`,
            workspaceId: create.workspaceId,
            userId: create.userId,
            role: create.role,
            createdAt: new Date(),
          };
          memberships.push(created);
          return created;
        },
      ),
    },
    workspaceInvitation: {
      updateMany: jest.fn(
        async ({
          where: { workspaceId, inviteeEmail, status },
          data,
        }: {
          where: { workspaceId: string; inviteeEmail: string; status: string };
          data: { status: SeedInvitation['status'] };
        }) => {
          let count = 0;
          for (const invitation of invitations) {
            if (
              invitation.workspaceId === workspaceId &&
              invitation.inviteeEmail === inviteeEmail &&
              invitation.status === status
            ) {
              invitation.status = data.status;
              count += 1;
            }
          }
          return { count };
        },
      ),
      create: jest.fn(
        async ({
          data,
        }: {
          data: Omit<SeedInvitation, 'id'>;
        }) => {
          const invitation: SeedInvitation = {
            ...data,
            id: `inv-${++invitationCount}`,
          };
          invitations.push(invitation);
          return invitation;
        },
      ),
      findUnique: jest.fn(
        async ({ where: { token } }: { where: { token: string } }) =>
          invitations.find((invitation) => invitation.token === token) ?? null,
      ),
      update: jest.fn(
        async ({
          where: { id },
          data,
        }: {
          where: { id: string };
          data: Partial<SeedInvitation>;
        }) => {
          const invitation = invitations.find((entry) => entry.id === id);
          if (!invitation) {
            throw new Error('invitation not found');
          }
          Object.assign(invitation, data);
          return invitation;
        },
      ),
    },
    $transaction: jest.fn(async (operations: Promise<unknown>[]) => Promise.all(operations)),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [WorkspacesController],
      providers: [
        WorkspacesService,
        WorkspaceInvitationsService,
        WorkspaceAccessService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useClass(TestSupabaseAuthGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('deve manter o prefixo global esperado para a fase', () => {
    expect(apiPrefix).toBe('/api/v1');
  });

  it('deve executar jornada integrada de convite, aceite e enforcement por papel', async () => {
    const createWorkspaceResponse = await request(app.getHttpServer())
      .post('/api/v1/workspaces')
      .set('Authorization', 'Bearer admin-token')
      .send({ name: 'Clínica Alfa' })
      .expect(201);

    const workspaceId = createWorkspaceResponse.body.id as string;

    const createInvitePro = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${workspaceId}/invitations`)
      .set('Authorization', 'Bearer admin-token')
      .send({
        email: 'pro@clinica.com',
        role: WorkspaceRole.PROFESSIONAL,
        expiresInDays: 7,
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/workspaces/invitations/accept')
      .set('Authorization', 'Bearer pro-token')
      .send({ token: createInvitePro.body.token })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${workspaceId}/invitations`)
      .set('Authorization', 'Bearer pro-token')
      .send({
        email: 'viewer@clinica.com',
        role: WorkspaceRole.VIEWER,
      })
      .expect(403);

    const createInviteViewer = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${workspaceId}/invitations`)
      .set('Authorization', 'Bearer admin-token')
      .send({
        email: 'viewer@clinica.com',
        role: WorkspaceRole.VIEWER,
      })
      .expect(201);

    const acceptViewerResponse = await request(app.getHttpServer())
      .post('/api/v1/workspaces/invitations/accept')
      .set('Authorization', 'Bearer viewer-token')
      .send({ token: createInviteViewer.body.token })
      .expect(201);

    expect(acceptViewerResponse.body.workspaceId).toBe(workspaceId);
    expect(acceptViewerResponse.body.role).toBe(WorkspaceRole.VIEWER);

    const listWorkspacesResponse = await request(app.getHttpServer())
      .get('/api/v1/workspaces')
      .set('Authorization', 'Bearer viewer-token')
      .expect(200);

    expect(listWorkspacesResponse.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          workspaceId,
          role: WorkspaceRole.VIEWER,
        }),
      ]),
    );
  });
});

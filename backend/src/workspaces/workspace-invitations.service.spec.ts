import { WorkspaceRole } from '@prisma/client';
import { WorkspaceInvitationsService } from './workspace-invitations.service';

describe('WorkspaceInvitationsService', () => {
  const InvitationStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
  } as const;

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    workspaceMember: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    workspaceInvitation: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  let service: WorkspaceInvitationsService;
  const workspaceAccessServiceMock = {
    requireAdmin: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new WorkspaceInvitationsService(
      prismaMock as never,
      workspaceAccessServiceMock as never,
    );
  });

  it('deve criar invitation pendente quando admin convida membro', async () => {
    workspaceAccessServiceMock.requireAdmin.mockResolvedValue({
      user: {
        id: 'admin-user-id',
        email: 'admin@example.com',
      },
    });
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'admin-user-id',
      email: 'admin@example.com',
    });
    prismaMock.workspaceInvitation.create.mockResolvedValue({
      id: 'inv-1',
      workspaceId: 'workspace-1',
      inviteeEmail: 'novo@exemplo.com',
      role: WorkspaceRole.VIEWER,
      status: InvitationStatus.PENDING,
      token: 'token-1',
      expiresAt: new Date('2030-01-01T00:00:00.000Z'),
    });

    const result = await service.createInvitation('workspace-1', 'auth-admin', {
      email: '  NOVO@EXEMPLO.COM ',
      role: WorkspaceRole.VIEWER,
      expiresInDays: 10,
    });

    expect(workspaceAccessServiceMock.requireAdmin).toHaveBeenCalledWith(
      'workspace-1',
      'auth-admin',
    );
    expect(prismaMock.workspaceInvitation.updateMany).toHaveBeenCalled();
    expect(prismaMock.workspaceInvitation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          workspaceId: 'workspace-1',
          inviterUserId: 'admin-user-id',
          inviteeEmail: 'novo@exemplo.com',
          role: WorkspaceRole.VIEWER,
          status: InvitationStatus.PENDING,
        }),
      }),
    );
    expect(result.status).toBe(InvitationStatus.PENDING);
  });

  it('deve aceitar invitation válido e criar membership', async () => {
    prismaMock.workspaceInvitation.findUnique.mockResolvedValue({
      id: 'inv-1',
      workspaceId: 'workspace-1',
      inviteeEmail: 'novo@exemplo.com',
      role: WorkspaceRole.PROFESSIONAL,
      status: InvitationStatus.PENDING,
      expiresAt: new Date('2030-01-01T00:00:00.000Z'),
    });
    prismaMock.user.upsert.mockResolvedValue({ id: 'invitee-user-id' });
    prismaMock.$transaction.mockResolvedValue([{}, {}]);

    const result = await service.acceptInvitation(
      'token-1',
      'auth-invitee',
      'NOVO@EXEMPLO.COM',
    );

    expect(prismaMock.user.upsert).toHaveBeenCalledWith({
      where: { supabaseAuthId: 'auth-invitee' },
      create: {
        supabaseAuthId: 'auth-invitee',
        email: 'novo@exemplo.com',
        fullName: 'novo@exemplo.com',
      },
      update: { email: 'novo@exemplo.com' },
    });
    expect(prismaMock.$transaction).toHaveBeenCalled();
    expect(result.status).toBe(InvitationStatus.ACCEPTED);
  });
});

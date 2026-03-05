import { ForbiddenException } from '@nestjs/common';
import { WorkspaceRole } from '../common/enums/role.enum';
import { WorkspaceAccessService } from './workspace-access.service';

describe('WorkspaceAccessService', () => {
  const prismaMock = {
    user: {
      findUnique: jest.fn(),
    },
    workspaceMember: {
      findUnique: jest.fn(),
    },
  };

  let service: WorkspaceAccessService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new WorkspaceAccessService(prismaMock as never);
  });

  it('deve permitir role ADMIN em mutação administrativa', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'user-1' });
    prismaMock.workspaceMember.findUnique.mockResolvedValue({
      role: WorkspaceRole.ADMIN,
    });

    await expect(service.requireAdmin('workspace-1', 'auth-1')).resolves.toEqual({
      user: { id: 'user-1' },
      membership: { role: WorkspaceRole.ADMIN },
    });
  });

  it('deve responder 403 para role não admin', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'user-2' });
    prismaMock.workspaceMember.findUnique.mockResolvedValue({
      role: WorkspaceRole.PROFESSIONAL,
    });

    await expect(service.requireAdmin('workspace-1', 'auth-2')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });
});

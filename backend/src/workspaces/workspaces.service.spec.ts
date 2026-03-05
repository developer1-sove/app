import { WorkspaceRole } from '../common/enums/role.enum';
import { WorkspacesService } from './workspaces.service';

describe('WorkspacesService', () => {
  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    workspaceMember: {
      findMany: jest.fn(),
    },
    workspace: {
      create: jest.fn(),
    },
  };

  const createWorkspaceDto = {
    name: 'Clinica Aurora',
    specialty: 'Fisioterapia',
    taxId: '12345678000190',
  };

  let service: WorkspacesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new WorkspacesService(prismaMock as never);
  });

  describe('listByUser (WORK-01)', () => {
    it('deve retornar lista vazia quando usuário não existir', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const result = await service.listByUser('missing-user');

      expect(result).toEqual([]);
      expect(prismaMock.workspaceMember.findMany).not.toHaveBeenCalled();
    });

    it('deve retornar memberships do usuário quando existir', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: 'local-user-id' });
      prismaMock.workspaceMember.findMany.mockResolvedValue([
        {
          id: 'membership-1',
          workspaceId: 'workspace-1',
          role: WorkspaceRole.ADMIN,
          workspace: { id: 'workspace-1', name: 'Clinica Aurora' },
        },
      ]);

      const result = await service.listByUser('auth-user-id');

      expect(prismaMock.workspaceMember.findMany).toHaveBeenCalledWith({
        where: { userId: 'local-user-id' },
        include: { workspace: true },
        orderBy: { workspace: { createdAt: 'desc' } },
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.role).toBe(WorkspaceRole.ADMIN);
    });
  });

  describe('create (WORK-01)', () => {
    it('deve criar workspace com membro ADMIN para o dono', async () => {
      prismaMock.user.upsert.mockResolvedValue({
        id: 'local-user-id',
        supabaseAuthId: 'auth-user-id',
      });
      prismaMock.workspace.create.mockResolvedValue({
        id: 'workspace-1',
        name: createWorkspaceDto.name,
        members: [{ userId: 'local-user-id', role: WorkspaceRole.ADMIN }],
      });

      const result = await service.create(
        'auth-user-id',
        {
          name: ` ${createWorkspaceDto.name} `,
          specialty: ` ${createWorkspaceDto.specialty} `,
          taxId: ` ${createWorkspaceDto.taxId} `,
        },
        'owner@example.com',
      );

      expect(prismaMock.user.upsert).toHaveBeenCalledWith({
        where: { supabaseAuthId: 'auth-user-id' },
        create: {
          supabaseAuthId: 'auth-user-id',
          email: 'owner@example.com',
          fullName: 'Workspace Owner',
        },
        update: { email: 'owner@example.com' },
      });
      expect(prismaMock.workspace.create).toHaveBeenCalledWith({
        data: {
          name: createWorkspaceDto.name,
          specialty: createWorkspaceDto.specialty,
          taxId: createWorkspaceDto.taxId,
          members: {
            create: {
              userId: 'local-user-id',
              role: WorkspaceRole.ADMIN,
            },
          },
        },
        include: {
          members: true,
        },
      });
      expect(result.id).toBe('workspace-1');
    });

    it('deve normalizar specialty e taxId vazios para null', async () => {
      prismaMock.user.upsert.mockResolvedValue({
        id: 'local-user-id',
      });
      prismaMock.workspace.create.mockResolvedValue({
        id: 'workspace-3',
      });

      await service.create(
        'auth-user-id',
        {
          name: 'Clinica Nova',
          specialty: '   ',
          taxId: '   ',
        },
        'owner@example.com',
      );

      expect(prismaMock.workspace.create).toHaveBeenCalledWith({
        data: {
          name: 'Clinica Nova',
          specialty: null,
          taxId: null,
          members: {
            create: {
              userId: 'local-user-id',
              role: WorkspaceRole.ADMIN,
            },
          },
        },
        include: {
          members: true,
        },
      });
    });

    it('deve usar e-mail placeholder quando não receber e-mail do usuário', async () => {
      prismaMock.user.upsert.mockResolvedValue({
        id: 'local-user-id',
      });
      prismaMock.workspace.create.mockResolvedValue({
        id: 'workspace-2',
        members: [],
      });

      await service.create('auth-user-id', createWorkspaceDto);

      expect(prismaMock.user.upsert).toHaveBeenCalledWith({
        where: { supabaseAuthId: 'auth-user-id' },
        create: {
          supabaseAuthId: 'auth-user-id',
          email: 'auth-user-id@placeholder.local',
          fullName: 'Workspace Owner',
        },
        update: {},
      });
    });
  });

  describe('seleção de contexto e autorização (WORK-02..04)', () => {
    it.todo('deve persistir e restaurar o workspace ativo na seleção de contexto');
    it('deve mapear papéis administrativos esperados para enforcement de role', () => {
      expect(WorkspaceRole.ADMIN).toBe('ADMIN');
      expect(WorkspaceRole.PROFESSIONAL).toBe('PROFESSIONAL');
      expect(WorkspaceRole.VIEWER).toBe('VIEWER');
    });
  });
});

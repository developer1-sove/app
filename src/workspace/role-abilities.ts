import type { WorkspaceMembership } from '@/src/api/workspace-api';

export type WorkspaceRole = WorkspaceMembership['role'];

export type WorkspaceAbilities = {
  canInviteMember: boolean;
  canManageMembers: boolean;
  canCreateWorkspace: boolean;
};

const roleAbilityMatrix: Record<WorkspaceRole, WorkspaceAbilities> = {
  ADMIN: {
    canInviteMember: true,
    canManageMembers: true,
    canCreateWorkspace: true,
  },
  PROFESSIONAL: {
    canInviteMember: false,
    canManageMembers: false,
    canCreateWorkspace: true,
  },
  VIEWER: {
    canInviteMember: false,
    canManageMembers: false,
    canCreateWorkspace: true,
  },
};

const noWorkspaceAbilities: WorkspaceAbilities = {
  canInviteMember: false,
  canManageMembers: false,
  canCreateWorkspace: true,
};

export function resolveWorkspaceAbilities(role?: WorkspaceRole | null): WorkspaceAbilities {
  if (!role) {
    return noWorkspaceAbilities;
  }

  return roleAbilityMatrix[role];
}

export function describeWorkspaceRole(role?: WorkspaceRole | null) {
  if (role === 'ADMIN') return 'admin';
  if (role === 'PROFESSIONAL') return 'profissional';
  if (role === 'VIEWER') return 'visualizador';
  return 'sem papel definido';
}

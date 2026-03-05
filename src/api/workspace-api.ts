import { httpRequest } from '@/src/api/http-client';

export interface Workspace {
  id: string;
  name: string;
  specialty: string | null;
  taxId: string | null;
  createdAt?: string;
}

export interface WorkspaceMembership {
  id: string;
  workspaceId: string;
  role: 'ADMIN' | 'PROFESSIONAL' | 'VIEWER';
  workspace: Workspace;
}

export interface CreateWorkspacePayload {
  name: string;
  specialty?: string;
  taxId?: string;
}

export function listWorkspaces() {
  return httpRequest<WorkspaceMembership[]>('/workspaces');
}

export function createWorkspace(payload: CreateWorkspacePayload) {
  return httpRequest<Workspace>('/workspaces', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

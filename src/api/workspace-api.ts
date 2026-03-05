import { HttpRequestError, httpRequest } from '@/src/api/http-client';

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

export type WorkspaceInvitationRole = WorkspaceMembership['role'];

export type WorkspaceInvitationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'EXPIRED'
  | 'INVALID'
  | 'ALREADY_ACCEPTED';

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceInvitationRole;
  status: WorkspaceInvitationStatus;
  token: string;
  expiresAt: string;
  createdAt?: string;
  acceptedAt?: string | null;
}

export interface CreateWorkspaceInvitationPayload {
  email: string;
  role: WorkspaceInvitationRole;
}

export interface AcceptWorkspaceInvitationPayload {
  token: string;
}

export interface AcceptWorkspaceInvitationResult {
  code: string;
  message: string;
  workspaceId: string;
  role: WorkspaceInvitationRole;
  status: WorkspaceInvitationStatus;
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

export function listWorkspaceInvitations(workspaceId: string) {
  return httpRequest<WorkspaceInvitation[]>(`/workspaces/${workspaceId}/invitations`);
}

export function createWorkspaceInvitation(
  workspaceId: string,
  payload: CreateWorkspaceInvitationPayload,
) {
  return httpRequest<WorkspaceInvitation & { code: string; message: string }>(
    `/workspaces/${workspaceId}/invitations`,
    {
    method: 'POST',
    body: JSON.stringify(payload),
    },
  );
}

export function acceptWorkspaceInvitation(payload: AcceptWorkspaceInvitationPayload) {
  return httpRequest<AcceptWorkspaceInvitationResult>('/workspaces/invitations/accept', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

const workspaceAccessDeniedCodes = new Set([
  'WORKSPACE_ACCESS_DENIED',
  'WORKSPACE_ADMIN_REQUIRED',
]);

export function isWorkspaceAccessDeniedError(error: unknown) {
  if (!(error instanceof HttpRequestError) || error.status !== 403) {
    return false;
  }

  if (!error.code) {
    return true;
  }

  return workspaceAccessDeniedCodes.has(error.code);
}

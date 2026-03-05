import { AuthResponse } from '@/src/api/auth-api';

export type PersistedSession = Omit<AuthResponse, 'requiresEmailConfirmation'>;
export interface PersistedWorkspaceContext {
  userId: string;
  activeWorkspaceId: string | null;
  lastWorkspaceId: string | null;
}

const SESSION_STORAGE_KEY = 'app1.session.v1';
const WORKSPACE_CONTEXT_KEY = 'app1.workspace-context.v1';
let inMemorySession: PersistedSession | null = null;
let inMemoryWorkspaceContext: PersistedWorkspaceContext | null = null;

function hasWebStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export async function loadSession(): Promise<PersistedSession | null> {
  if (hasWebStorage()) {
    const value = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!value) return null;
    try {
      return JSON.parse(value) as PersistedSession;
    } catch {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }

  return inMemorySession;
}

export async function saveSession(session: PersistedSession): Promise<void> {
  if (hasWebStorage()) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    return;
  }

  inMemorySession = session;
}

export async function clearSession(): Promise<void> {
  if (hasWebStorage()) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }

  inMemorySession = null;
}

export async function loadWorkspaceContext(
  userId: string,
): Promise<PersistedWorkspaceContext | null> {
  if (hasWebStorage()) {
    const value = window.localStorage.getItem(WORKSPACE_CONTEXT_KEY);
    if (!value) return null;
    try {
      const parsed = JSON.parse(value) as PersistedWorkspaceContext;
      return parsed.userId === userId ? parsed : null;
    } catch {
      window.localStorage.removeItem(WORKSPACE_CONTEXT_KEY);
      return null;
    }
  }

  if (!inMemoryWorkspaceContext || inMemoryWorkspaceContext.userId !== userId) {
    return null;
  }

  return inMemoryWorkspaceContext;
}

export async function saveWorkspaceContext(
  context: PersistedWorkspaceContext,
): Promise<void> {
  if (hasWebStorage()) {
    window.localStorage.setItem(WORKSPACE_CONTEXT_KEY, JSON.stringify(context));
    return;
  }

  inMemoryWorkspaceContext = context;
}

export async function clearWorkspaceContext(): Promise<void> {
  if (hasWebStorage()) {
    window.localStorage.removeItem(WORKSPACE_CONTEXT_KEY);
    return;
  }

  inMemoryWorkspaceContext = null;
}

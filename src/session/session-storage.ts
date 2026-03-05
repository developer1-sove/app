import { AuthResponse } from '@/src/api/auth-api';

export type PersistedSession = Omit<AuthResponse, 'requiresEmailConfirmation'>;

const SESSION_STORAGE_KEY = 'app1.session.v1';
let inMemorySession: PersistedSession | null = null;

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

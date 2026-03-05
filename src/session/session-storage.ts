import { AuthResponse } from '@/src/api/auth-api';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type PersistedSession = Omit<AuthResponse, 'requiresEmailConfirmation'>;
export interface PersistedWorkspaceContext {
  userId: string;
  activeWorkspaceId: string | null;
  lastWorkspaceId: string | null;
}

const SESSION_STORAGE_KEY = 'app1.session.v1';
const WORKSPACE_CONTEXT_KEY = 'app1.workspace-context.v1';

function hasWebStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

async function getStoredValue(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (!hasWebStorage()) return null;
    return window.localStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

async function setStoredValue(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (!hasWebStorage()) return;
    window.localStorage.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function clearStoredValue(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (!hasWebStorage()) return;
    window.localStorage.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key);
}

export async function loadSession(): Promise<PersistedSession | null> {
  const value = await getStoredValue(SESSION_STORAGE_KEY);
  if (!value) return null;
  try {
    return JSON.parse(value) as PersistedSession;
  } catch {
    await clearStoredValue(SESSION_STORAGE_KEY);
    return null;
  }
}

export async function saveSession(session: PersistedSession): Promise<void> {
  await setStoredValue(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  await clearStoredValue(SESSION_STORAGE_KEY);
}

export async function loadWorkspaceContext(
  userId: string,
): Promise<PersistedWorkspaceContext | null> {
  const value = await getStoredValue(WORKSPACE_CONTEXT_KEY);
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as PersistedWorkspaceContext;
    return parsed.userId === userId ? parsed : null;
  } catch {
    await clearStoredValue(WORKSPACE_CONTEXT_KEY);
    return null;
  }
}

export async function saveWorkspaceContext(
  context: PersistedWorkspaceContext,
): Promise<void> {
  await setStoredValue(WORKSPACE_CONTEXT_KEY, JSON.stringify(context));
}

export async function clearWorkspaceContext(): Promise<void> {
  await clearStoredValue(WORKSPACE_CONTEXT_KEY);
}

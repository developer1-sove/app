import { login, LoginPayload, register, RegisterPayload } from '@/src/api/auth-api';
import { configureHttpClient, resetUnauthorizedHandling } from '@/src/api/http-client';
import { clearSession, loadSession, PersistedSession, saveSession } from '@/src/session/session-storage';
import { useRouter } from 'expo-router';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

interface SessionContextValue {
  session: PersistedSession | null;
  isHydrating: boolean;
  hasHydratedSession: boolean;
  isHttpClientReady: boolean;
  isBootstrapping: boolean;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  signIn: (payload: LoginPayload) => Promise<{ requiresEmailConfirmation: boolean; email: string }>;
  signUp: (payload: RegisterPayload) => Promise<{ requiresEmailConfirmation: boolean; email: string }>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<PersistedSession | null>(null);
  const [hasHydratedSession, setHasHydratedSession] = useState(false);
  const [isHttpClientReady, setIsHttpClientReady] = useState(false);
  const isClearingSessionRef = useRef(false);
  const sessionRef = useRef<PersistedSession | null>(null);
  const hasHydratedSessionRef = useRef(false);
  const isHttpClientReadyRef = useRef(false);
  const isAuthReadyRef = useRef(false);
  const logoutRef = useRef<() => Promise<void>>(async () => {});
  const isHydrating = !hasHydratedSession;
  const isBootstrapping = !hasHydratedSession || !isHttpClientReady;
  const isAuthReady = hasHydratedSession && isHttpClientReady;

  const syncAuthOperationalState = useCallback(
    (
      nextState: Partial<{
        session: PersistedSession | null;
        hasHydratedSession: boolean;
        isHttpClientReady: boolean;
      }>,
    ) => {
      const previousToken = sessionRef.current?.accessToken ?? null;

      if ('session' in nextState) {
        sessionRef.current = nextState.session ?? null;
        setSession(nextState.session ?? null);
      }

      if ('hasHydratedSession' in nextState) {
        hasHydratedSessionRef.current = Boolean(nextState.hasHydratedSession);
        setHasHydratedSession(Boolean(nextState.hasHydratedSession));
      }

      if ('isHttpClientReady' in nextState) {
        isHttpClientReadyRef.current = Boolean(nextState.isHttpClientReady);
        setIsHttpClientReady(Boolean(nextState.isHttpClientReady));
      }

      isAuthReadyRef.current = hasHydratedSessionRef.current && isHttpClientReadyRef.current;

      const nextToken = sessionRef.current?.accessToken ?? null;
      if (previousToken !== nextToken || !isAuthReadyRef.current) {
        resetUnauthorizedHandling();
      }
    },
    [],
  );

  const persistAuthenticatedSession = useCallback(async (nextSession: PersistedSession) => {
    syncAuthOperationalState({
      session: nextSession,
      hasHydratedSession: true,
      isHttpClientReady: true,
    });
    await saveSession(nextSession);
  }, [syncAuthOperationalState]);

  const logout = useCallback(async () => {
    if (isClearingSessionRef.current) return;
    isClearingSessionRef.current = true;
    syncAuthOperationalState({
      session: null,
      hasHydratedSession: true,
      isHttpClientReady: true,
    });
    try {
      await clearSession();
      router.replace('/(auth)/login');
    } finally {
      isClearingSessionRef.current = false;
    }
  }, [router, syncAuthOperationalState]);

  logoutRef.current = logout;

  useEffect(() => {
    configureHttpClient({
      getAccessToken: () => (isAuthReadyRef.current ? sessionRef.current?.accessToken ?? null : null),
      onUnauthorized: () => {
        if (!isAuthReadyRef.current) return;
        void logoutRef.current();
      },
      isAuthBootstrapComplete: () => isAuthReadyRef.current,
    });
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const storedSession = await loadSession();
        if (storedSession?.accessToken) {
          syncAuthOperationalState({ session: storedSession });
        } else {
          syncAuthOperationalState({ session: null });
          await clearSession();
        }
      } catch {
        syncAuthOperationalState({ session: null });
        await clearSession();
      } finally {
        syncAuthOperationalState({
          hasHydratedSession: true,
          isHttpClientReady: true,
        });
      }
    })();
  }, [syncAuthOperationalState]);

  const signIn = useCallback(
    async (payload: LoginPayload) => {
      const result = await login(payload);
      if (result.requiresEmailConfirmation || !result.accessToken) {
        await clearSession();
        syncAuthOperationalState({
          session: null,
          hasHydratedSession: true,
          isHttpClientReady: true,
        });
      } else {
        await persistAuthenticatedSession({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          expiresIn: result.expiresIn,
          tokenType: result.tokenType,
          user: result.user,
        });
      }

      return {
        requiresEmailConfirmation: result.requiresEmailConfirmation,
        email: result.user.email ?? payload.email,
      };
    },
    [persistAuthenticatedSession, syncAuthOperationalState],
  );

  const signUp = useCallback(
    async (payload: RegisterPayload) => {
      const result = await register(payload);
      if (result.requiresEmailConfirmation || !result.accessToken) {
        await clearSession();
        syncAuthOperationalState({
          session: null,
          hasHydratedSession: true,
          isHttpClientReady: true,
        });
      } else {
        await persistAuthenticatedSession({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          expiresIn: result.expiresIn,
          tokenType: result.tokenType,
          user: result.user,
        });
      }

      return {
        requiresEmailConfirmation: result.requiresEmailConfirmation,
        email: result.user.email ?? payload.email,
      };
    },
    [persistAuthenticatedSession, syncAuthOperationalState],
  );

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      isHydrating,
      hasHydratedSession,
      isHttpClientReady,
      isBootstrapping,
      isAuthReady,
      isAuthenticated: Boolean(session?.accessToken),
      signIn,
      signUp,
      logout,
    }),
    [
      hasHydratedSession,
      isAuthReady,
      isBootstrapping,
      isHttpClientReady,
      isHydrating,
      logout,
      session,
      signIn,
      signUp,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession deve ser usado dentro de SessionProvider');
  }
  return context;
}

import { login, LoginPayload, register, RegisterPayload } from '@/src/api/auth-api';
import { configureHttpClient } from '@/src/api/http-client';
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
  const isHydrating = !hasHydratedSession;
  const isBootstrapping = !hasHydratedSession || !isHttpClientReady;
  const isAuthReady = hasHydratedSession && isHttpClientReady;

  const persistAuthenticatedSession = useCallback(async (nextSession: PersistedSession) => {
    setSession(nextSession);
    await saveSession(nextSession);
  }, []);

  const logout = useCallback(async () => {
    if (isClearingSessionRef.current) return;
    isClearingSessionRef.current = true;
    setSession(null);
    try {
      await clearSession();
      router.replace('/(auth)/login');
    } finally {
      isClearingSessionRef.current = false;
    }
  }, [router]);

  useEffect(() => {
    void (async () => {
      try {
        const storedSession = await loadSession();
        if (storedSession?.accessToken) {
          setSession(storedSession);
        } else {
          await clearSession();
        }
      } catch {
        setSession(null);
        await clearSession();
      } finally {
        setHasHydratedSession(true);
      }
    })();
  }, []);

  useEffect(() => {
    configureHttpClient({
      getAccessToken: () => (isHydrating ? null : session?.accessToken ?? null),
      onUnauthorized: () => {
        if (isHydrating) return;
        void logout();
      },
    });

    if (!hasHydratedSession) {
      if (isHttpClientReady) {
        setIsHttpClientReady(false);
      }
      return;
    }

    if (!isHttpClientReady) {
      setIsHttpClientReady(true);
    }
  }, [hasHydratedSession, isHydrating, isHttpClientReady, logout, session?.accessToken]);

  const signIn = useCallback(
    async (payload: LoginPayload) => {
      const result = await login(payload);
      if (result.requiresEmailConfirmation || !result.accessToken) {
        await clearSession();
        setSession(null);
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
    [persistAuthenticatedSession],
  );

  const signUp = useCallback(
    async (payload: RegisterPayload) => {
      const result = await register(payload);
      if (result.requiresEmailConfirmation || !result.accessToken) {
        await clearSession();
        setSession(null);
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
    [persistAuthenticatedSession],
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

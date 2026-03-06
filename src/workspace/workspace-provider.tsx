import {
  acceptWorkspaceInvitation,
  createWorkspace,
  CreateWorkspacePayload,
  listWorkspaces,
  WorkspaceMembership,
} from '@/src/api/workspace-api';
import { useSession } from '@/src/session/session-provider';
import {
  loadWorkspaceContext,
  saveWorkspaceContext,
} from '@/src/session/session-storage';
import {
  acceptedInvitationResult,
  extractInvitationToken,
  InvitationFlowResult,
  mapInvitationAcceptError,
} from '@/src/workspace/workspace-invitations';
import {
  resolveWorkspaceAbilities,
  WorkspaceAbilities,
  WorkspaceRole,
} from '@/src/workspace/role-abilities';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface WorkspaceContextValue {
  workspaces: WorkspaceMembership[];
  activeWorkspaceId: string | null;
  activeWorkspace: WorkspaceMembership | null;
  activeWorkspaceRole: WorkspaceRole | null;
  workspaceAbilities: WorkspaceAbilities;
  isLoading: boolean;
  isCreating: boolean;
  isAcceptingInvitation: boolean;
  isSwitchingWorkspace: boolean;
  error: string | null;
  refreshWorkspaces: (preferredWorkspaceId?: string) => Promise<void>;
  handleWorkspaceAccessDenied: () => Promise<void>;
  createFirstWorkspace: (payload: CreateWorkspacePayload) => Promise<void>;
  acceptInvitation: (tokenOrCode: string) => Promise<InvitationFlowResult>;
  setActiveWorkspaceId: (workspaceId: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { session, isAuthenticated, isAuthReady } = useSession();
  const [workspaces, setWorkspaces] = useState<WorkspaceMembership[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isAcceptingInvitation, setIsAcceptingInvitation] = useState(false);
  const [isSwitchingWorkspace, setIsSwitchingWorkspace] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canLoadProtectedWorkspaces = isAuthenticated && isAuthReady;

  const resolveActiveWorkspace = useCallback(
    async (memberships: WorkspaceMembership[], preferredWorkspaceId?: string) => {
      const userId = session?.user.id;
      if (!userId) {
        setActiveWorkspaceIdState(null);
        return;
      }

      if (memberships.length === 0) {
        setActiveWorkspaceIdState(null);
        await saveWorkspaceContext({
          userId,
          activeWorkspaceId: null,
          lastWorkspaceId: null,
        });
        return;
      }

      const validWorkspaceIds = memberships.map((member) => member.workspaceId);
      const persistedContext = await loadWorkspaceContext(userId);

      const resolvedWorkspaceId =
        (preferredWorkspaceId && validWorkspaceIds.includes(preferredWorkspaceId) && preferredWorkspaceId) ||
        (activeWorkspaceId && validWorkspaceIds.includes(activeWorkspaceId) && activeWorkspaceId) ||
        (persistedContext?.activeWorkspaceId &&
          validWorkspaceIds.includes(persistedContext.activeWorkspaceId) &&
          persistedContext.activeWorkspaceId) ||
        (persistedContext?.lastWorkspaceId &&
          validWorkspaceIds.includes(persistedContext.lastWorkspaceId) &&
          persistedContext.lastWorkspaceId) ||
        memberships[0].workspaceId;

      setActiveWorkspaceIdState(resolvedWorkspaceId);
      await saveWorkspaceContext({
        userId,
        activeWorkspaceId: resolvedWorkspaceId,
        lastWorkspaceId: resolvedWorkspaceId,
      });
    },
    [activeWorkspaceId, session?.user.id],
  );

  const refreshWorkspaces = useCallback(async (preferredWorkspaceId?: string) => {
    if (!isAuthenticated) {
      setWorkspaces([]);
      setActiveWorkspaceIdState(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    if (!isAuthReady) {
      setIsLoading(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const memberships = await listWorkspaces();
      setWorkspaces(memberships);
      await resolveActiveWorkspace(memberships, preferredWorkspaceId);
    } catch {
      setError('Não foi possível carregar seus workspaces agora.');
      setWorkspaces([]);
      setActiveWorkspaceIdState(null);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthReady, isAuthenticated, resolveActiveWorkspace]);

  useEffect(() => {
    if (!isAuthenticated) {
      void refreshWorkspaces();
      return;
    }

    if (!canLoadProtectedWorkspaces) {
      setIsLoading(true);
      return;
    }

    void refreshWorkspaces();
  }, [canLoadProtectedWorkspaces, isAuthenticated, refreshWorkspaces]);

  const createFirstWorkspace = useCallback(
    async (payload: CreateWorkspacePayload) => {
      setIsCreating(true);
      setError(null);
      try {
        const createdWorkspace = await createWorkspace(payload);
        const memberships = await listWorkspaces();
        setWorkspaces(memberships);
        await resolveActiveWorkspace(memberships, createdWorkspace.id);
      } catch {
        setError('Não foi possível criar o workspace agora.');
        throw new Error('create-workspace-failed');
      } finally {
        setIsCreating(false);
      }
    },
    [resolveActiveWorkspace],
  );

  const setActiveWorkspaceId = useCallback(
    async (workspaceId: string) => {
      if (!session?.user.id) return;

      const exists = workspaces.some((workspace) => workspace.workspaceId === workspaceId);
      if (!exists) return;

      setActiveWorkspaceIdState(workspaceId);
      await saveWorkspaceContext({
        userId: session.user.id,
        activeWorkspaceId: workspaceId,
        lastWorkspaceId: workspaceId,
      });

      setIsSwitchingWorkspace(true);
      setError(null);
      try {
        await refreshWorkspaces(workspaceId);
      } catch {
        setError('Não foi possível revalidar permissões do workspace selecionado.');
      } finally {
        setIsSwitchingWorkspace(false);
      }
    },
    [refreshWorkspaces, session?.user.id, workspaces],
  );

  const acceptInvitation = useCallback(
    async (tokenOrCode: string) => {
      const token = extractInvitationToken(tokenOrCode);
      if (!token) {
        return {
          status: 'INVALID',
          message: 'Informe um token ou link válido de convite.',
        };
      }

      setIsAcceptingInvitation(true);
      setError(null);
      try {
        const accepted = await acceptWorkspaceInvitation({ token });
        await refreshWorkspaces();
        return acceptedInvitationResult(accepted.message);
      } catch (acceptError) {
        const mapped = mapInvitationAcceptError(acceptError);
        setError(mapped.message);
        return mapped;
      } finally {
        setIsAcceptingInvitation(false);
      }
    },
    [refreshWorkspaces],
  );

  const handleWorkspaceAccessDenied = useCallback(async () => {
    setError('Seu acesso a este workspace mudou. Recarregamos suas permissões.');
    await refreshWorkspaces();
  }, [refreshWorkspaces]);

  const activeWorkspace =
    workspaces.find((workspace) => workspace.workspaceId === activeWorkspaceId) ?? null;
  const activeWorkspaceRole = activeWorkspace?.role ?? null;
  const workspaceAbilities = resolveWorkspaceAbilities(activeWorkspaceRole);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      workspaces,
      activeWorkspaceId,
      activeWorkspace,
      activeWorkspaceRole,
      workspaceAbilities,
      isLoading,
      isCreating,
      isAcceptingInvitation,
      isSwitchingWorkspace,
      error,
      refreshWorkspaces,
      handleWorkspaceAccessDenied,
      createFirstWorkspace,
      acceptInvitation,
      setActiveWorkspaceId,
    }),
    [
      activeWorkspaceId,
      activeWorkspace,
      activeWorkspaceRole,
      createFirstWorkspace,
      error,
      acceptInvitation,
      isCreating,
      isAcceptingInvitation,
      isLoading,
      isSwitchingWorkspace,
      refreshWorkspaces,
      handleWorkspaceAccessDenied,
      setActiveWorkspaceId,
      workspaceAbilities,
      workspaces,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace deve ser usado dentro de WorkspaceProvider');
  }

  return context;
}

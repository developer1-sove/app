import {
  createWorkspaceInvitation,
  isWorkspaceAccessDeniedError,
  listWorkspaceInvitations,
  WorkspaceInvitation,
  WorkspaceInvitationRole,
} from '@/src/api/workspace-api';
import { WorkspaceProvider, useWorkspace } from '@/src/workspace/workspace-provider';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const invitationRoles: WorkspaceInvitationRole[] = ['PROFESSIONAL', 'VIEWER'];

const roleLabels: Record<WorkspaceInvitationRole, string> = {
  ADMIN: 'Admin',
  PROFESSIONAL: 'Profissional',
  VIEWER: 'Visualizador',
};

const statusLabels: Record<WorkspaceInvitation['status'], string> = {
  PENDING: 'Pendente',
  ACCEPTED: 'Aceito',
  EXPIRED: 'Expirado',
  INVALID: 'Inválido',
  ALREADY_ACCEPTED: 'Já aceito',
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function WorkspaceMembersScreen() {
  const {
    acceptInvitation,
    activeWorkspace,
    activeWorkspaceId,
    handleWorkspaceAccessDenied,
    isAcceptingInvitation,
    workspaceAbilities,
  } = useWorkspace();
  const [email, setEmail] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [role, setRole] = useState<WorkspaceInvitationRole>('PROFESSIONAL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [isRefreshingList, setIsRefreshingList] = useState(false);

  const canManageMembers = workspaceAbilities.canManageMembers;
  const canSubmit = Boolean(activeWorkspaceId && workspaceAbilities.canInviteMember && email.trim() && !isSubmitting);

  const loadInvitations = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!activeWorkspaceId || !canManageMembers) {
        setInvitations([]);
        return;
      }

      if (mode === 'initial') {
        setIsLoadingList(true);
      } else {
        setIsRefreshingList(true);
      }
      setError(null);

      try {
        const items = await listWorkspaceInvitations(activeWorkspaceId);
        setInvitations(items);
      } catch (loadError) {
        if (isWorkspaceAccessDeniedError(loadError)) {
          await handleWorkspaceAccessDenied();
          setError('Seu papel não permite gerenciar convites neste workspace.');
          setInvitations([]);
          return;
        }
        setError('Não foi possível carregar os convites pendentes.');
      } finally {
        if (mode === 'initial') {
          setIsLoadingList(false);
        } else {
          setIsRefreshingList(false);
        }
      }
    },
    [activeWorkspaceId, canManageMembers, handleWorkspaceAccessDenied],
  );

  useEffect(() => {
    if (!activeWorkspaceId || !canManageMembers) {
      setInvitations([]);
      return;
    }

    void loadInvitations('initial');
  }, [activeWorkspaceId, canManageMembers, loadInvitations]);

  const pendingInvitations = useMemo(
    () => invitations.filter((invitation) => invitation.status === 'PENDING'),
    [invitations],
  );

  async function handleInvite() {
    if (!activeWorkspaceId || !canSubmit) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (!emailPattern.test(normalizedEmail)) {
      setError('Informe um e-mail válido para enviar o convite.');
      setSuccess(null);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const invitation = await createWorkspaceInvitation(activeWorkspaceId, {
        email: normalizedEmail,
        role,
      });
      setInvitations((previous) => [invitation, ...previous]);
      setEmail('');
      setSuccess('Convite enviado com sucesso.');
    } catch (inviteError) {
      if (isWorkspaceAccessDeniedError(inviteError)) {
        await handleWorkspaceAccessDenied();
        setError('Seu papel não permite enviar convites neste workspace.');
        return;
      }
      setError('Não foi possível enviar o convite agora.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAcceptInvitation() {
    const result = await acceptInvitation(invitationCode);
    if (result.status === 'ACCEPTED') {
      setSuccess(result.message);
      setInvitationCode('');
      return;
    }

    setError(result.message);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Membros do workspace</Text>
      <Text style={styles.subtitle}>
        Workspace ativo: {activeWorkspace?.workspace.name ?? 'nenhum selecionado'}.
      </Text>

      {!activeWorkspaceId ? (
        <View style={styles.card}>
          <Text style={styles.cardText}>Selecione um workspace na Home para gerenciar membros.</Text>
        </View>
      ) : !canManageMembers ? (
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Seu papel neste workspace não permite ações administrativas de membros.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Convidar por e-mail</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="email@exemplo.com"
            style={styles.input}
            value={email}
          />

          <View style={styles.roleRow}>
            {invitationRoles.map((option) => (
              <Pressable
                key={option}
                onPress={() => setRole(option)}
                style={[styles.roleChip, role === option && styles.roleChipActive]}>
                <Text style={[styles.roleChipText, role === option && styles.roleChipTextActive]}>
                  {roleLabels[option]}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            disabled={!canSubmit}
            onPress={() => void handleInvite()}
            style={[styles.primaryButton, !canSubmit && styles.primaryButtonDisabled]}>
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Enviar convite</Text>
            )}
          </Pressable>
        </View>
      )}

      {success ? <Text style={styles.successText}>{success}</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Aceitar convite</Text>
        <Text style={styles.cardText}>
          Cole o token ou link recebido para entrar em um workspace existente.
        </Text>
        <TextInput
          autoCapitalize="none"
          onChangeText={setInvitationCode}
          placeholder="Token ou link do convite"
          style={styles.input}
          value={invitationCode}
        />
        <Pressable
          disabled={!invitationCode.trim() || isAcceptingInvitation}
          onPress={() => void handleAcceptInvitation()}
          style={[
            styles.primaryButton,
            (!invitationCode.trim() || isAcceptingInvitation) && styles.primaryButtonDisabled,
          ]}>
          {isAcceptingInvitation ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Aceitar convite</Text>
          )}
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.pendingHeader}>
          <Text style={styles.cardTitle}>Convites pendentes</Text>
          <Pressable
            disabled={isLoadingList || isRefreshingList || !activeWorkspaceId || !canManageMembers}
            onPress={() => {
              void loadInvitations('refresh');
            }}
            style={styles.refreshButton}>
            <Text style={styles.refreshButtonText}>
              {isRefreshingList ? 'Atualizando...' : 'Atualizar'}
            </Text>
          </Pressable>
        </View>
        {isLoadingList ? <ActivityIndicator /> : null}
        {!isLoadingList && pendingInvitations.length === 0 ? (
          <Text style={styles.cardText}>Nenhum convite pendente no momento.</Text>
        ) : null}
        {pendingInvitations.map((invitation) => (
          <View key={invitation.id} style={styles.invitationRow}>
            <View style={styles.invitationMain}>
              <Text style={styles.invitationEmail}>{invitation.email}</Text>
              <Text style={styles.invitationMeta}>
                Papel: {roleLabels[invitation.role]} • Status: {statusLabels[invitation.status]}
              </Text>
            </View>
            <Text style={styles.invitationCode}>{invitation.token}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function WorkspaceMembersRoute() {
  return (
    <WorkspaceProvider>
      <WorkspaceMembersScreen />
    </WorkspaceProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
    backgroundColor: '#F7F8FA',
    minHeight: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#334155',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  refreshButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  refreshButtonText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  cardText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  roleChip: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  roleChipActive: {
    borderColor: '#0F172A',
    backgroundColor: '#0F172A',
  },
  roleChipText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
  roleChipTextActive: {
    color: '#FFFFFF',
  },
  primaryButton: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
  },
  primaryButtonDisabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  successText: {
    color: '#047857',
    fontSize: 14,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 14,
  },
  invitationRow: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  invitationMain: {
    gap: 2,
  },
  invitationEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  invitationMeta: {
    fontSize: 12,
    color: '#475569',
  },
  invitationCode: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#0F172A',
  },
});

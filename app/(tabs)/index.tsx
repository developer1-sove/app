import { useSession } from '@/src/session/session-provider';
import { WorkspaceProvider, useWorkspace } from '@/src/workspace/workspace-provider';
import { WorkspaceSwitcher } from '@/src/workspace/workspace-switcher';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

function HomeWorkspaceScreen() {
  const router = useRouter();
  const { session, logout } = useSession();
  const {
    activeWorkspace,
    activeWorkspaceId,
    createFirstWorkspace,
    error,
    isCreating,
    isLoading,
    isSwitchingWorkspace,
    setActiveWorkspaceId,
    workspaceAbilities,
    workspaces,
  } = useWorkspace();

  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceSpecialty, setWorkspaceSpecialty] = useState('');
  const [workspaceTaxId, setWorkspaceTaxId] = useState('');
  const [membersAreaHint, setMembersAreaHint] = useState<string | null>(null);
  const canManageMembers = workspaceAbilities.canManageMembers;
  const canCreateWorkspace = workspaceAbilities.canCreateWorkspace;

  async function handleCreateWorkspace() {
    const normalizedName = workspaceName.trim();
    if (!normalizedName || isCreating || !canCreateWorkspace) return;

    try {
      await createFirstWorkspace({
        name: normalizedName,
        specialty: workspaceSpecialty.trim() || undefined,
        taxId: workspaceTaxId.trim() || undefined,
      });

      setWorkspaceName('');
      setWorkspaceSpecialty('');
      setWorkspaceTaxId('');
    } catch {
      // Erro já tratado no provider com mensagem de fallback.
    }
  }

  function openWorkspaceMembers() {
    if (activeWorkspaceId && !canManageMembers) {
      setMembersAreaHint(
        'Você entrou na área de membros como não-admin. Apenas admins podem convidar e gerenciar membros.',
      );
    } else {
      setMembersAreaHint(null);
    }

    router.push('/(tabs)/workspace-members');
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const emptyState = workspaces.length === 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sessão ativa</Text>
      <Text style={styles.subtitle}>
        Você entrou como {session?.user.email ?? 'usuário sem e-mail'}.
      </Text>

      {emptyState ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Crie seu primeiro workspace</Text>
          <Text style={styles.cardSubtitle}>
            Esse workspace será seu contexto inicial e você entra como admin.
          </Text>

          <TextInput
            onChangeText={setWorkspaceName}
            placeholder="Nome do workspace"
            style={styles.input}
            value={workspaceName}
          />
          <TextInput
            onChangeText={setWorkspaceSpecialty}
            placeholder="Especialidade (opcional)"
            style={styles.input}
            value={workspaceSpecialty}
          />
          <TextInput
            onChangeText={setWorkspaceTaxId}
            placeholder="CNPJ (opcional)"
            style={styles.input}
            value={workspaceTaxId}
          />

          <Pressable
            disabled={!workspaceName.trim() || isCreating || !canCreateWorkspace}
            onPress={() => void handleCreateWorkspace()}
            style={[
              styles.primaryButton,
              (!workspaceName.trim() || isCreating || !canCreateWorkspace) && styles.primaryButtonDisabled,
            ]}>
            {isCreating ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Criar workspace</Text>
            )}
          </Pressable>

          <Pressable
            onPress={openWorkspaceMembers}
            style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Tenho um convite para aceitar</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.activeWorkspaceCard}>
            <Text style={styles.activeWorkspaceLabel}>Workspace ativo</Text>
            <Text style={styles.activeWorkspaceName}>{activeWorkspace?.workspace.name ?? 'Sem seleção'}</Text>
            <Text style={styles.activeWorkspaceMeta}>
              Papel: {activeWorkspace?.role ?? 'N/A'}
            </Text>
          </View>

          <WorkspaceSwitcher
            activeWorkspaceId={activeWorkspaceId}
            onSelectWorkspace={(workspaceId) => {
              void setActiveWorkspaceId(workspaceId);
            }}
            workspaces={workspaces}
          />
          <Pressable
            onPress={openWorkspaceMembers}
            style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>
              {canManageMembers ? 'Gerenciar membros e convites' : 'Área de membros e convites'}
            </Text>
          </Pressable>
        </>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {isSwitchingWorkspace ? (
        <Text style={styles.infoText}>Atualizando permissões do workspace selecionado...</Text>
      ) : null}
      {membersAreaHint ? <Text style={styles.infoText}>{membersAreaHint}</Text> : null}

      <Pressable onPress={() => void logout()} style={styles.logoutButton}>
        <Text style={styles.logoutButtonText}>Sair deste dispositivo</Text>
      </Pressable>
    </View>
  );
}

export default function HomeScreen() {
  const { isAuthReady } = useSession();

  if (!isAuthReady) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <WorkspaceProvider>
      <HomeWorkspaceScreen />
    </WorkspaceProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#F7F8FA',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F8FA',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 18,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  activeWorkspaceCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  activeWorkspaceLabel: {
    fontSize: 12,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  activeWorkspaceName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  activeWorkspaceMeta: {
    marginTop: 4,
    fontSize: 14,
    color: '#475569',
  },
  errorText: {
    marginTop: 12,
    color: '#B91C1C',
    fontSize: 14,
  },
  infoText: {
    marginTop: 12,
    color: '#0F172A',
    fontSize: 14,
  },
  logoutButton: {
    height: 48,
    borderRadius: 10,
    backgroundColor: '#B91C1C',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
  },
});

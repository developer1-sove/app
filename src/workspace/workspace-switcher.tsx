import { WorkspaceMembership } from '@/src/api/workspace-api';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

interface WorkspaceSwitcherProps {
  workspaces: WorkspaceMembership[];
  activeWorkspaceId: string | null;
  onSelectWorkspace: (workspaceId: string) => void;
}

function roleLabel(role: WorkspaceMembership['role']) {
  if (role === 'ADMIN') return 'Admin';
  if (role === 'PROFESSIONAL') return 'Profissional';
  return 'Visualizador';
}

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
}: WorkspaceSwitcherProps) {
  const [search, setSearch] = useState('');

  const filteredWorkspaces = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return workspaces;

    return workspaces.filter((membership) =>
      membership.workspace.name.toLowerCase().includes(normalized),
    );
  }, [search, workspaces]);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Seu workspace</Text>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setSearch}
        placeholder="Buscar workspace"
        style={styles.searchInput}
        value={search}
      />

      <View style={styles.list}>
        {filteredWorkspaces.map((membership) => {
          const isActive = membership.workspaceId === activeWorkspaceId;
          return (
            <Pressable
              key={membership.id}
              onPress={() => onSelectWorkspace(membership.workspaceId)}
              style={[styles.workspaceItem, isActive && styles.workspaceItemActive]}>
              <View>
                <Text style={[styles.workspaceName, isActive && styles.workspaceNameActive]}>
                  {membership.workspace.name}
                </Text>
                <Text style={styles.workspaceRole}>{roleLabel(membership.role)}</Text>
              </View>
              {isActive ? <Text style={styles.activeBadge}>Ativo</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    borderRadius: 14,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#F8FAFC',
  },
  list: {
    gap: 8,
  },
  workspaceItem: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  workspaceItemActive: {
    borderColor: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  workspaceName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  workspaceNameActive: {
    color: '#020617',
  },
  workspaceRole: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  activeBadge: {
    fontSize: 12,
    color: '#FFFFFF',
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
});

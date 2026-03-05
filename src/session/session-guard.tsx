import { useSession } from '@/src/session/session-provider';
import { Redirect } from 'expo-router';
import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export function SessionGuard({ children }: { children: ReactNode }) {
  const { isBootstrapping, isAuthenticated } = useSession();

  if (isBootstrapping) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F8FA',
  },
});

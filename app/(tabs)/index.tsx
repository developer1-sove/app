import { useSession } from '@/src/session/session-provider';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const { session, logout } = useSession();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sessão ativa</Text>
      <Text style={styles.subtitle}>
        Você entrou como {session?.user.email ?? 'usuário sem e-mail'}.
      </Text>

      <Pressable onPress={() => void logout()} style={styles.button}>
        <Text style={styles.buttonText}>Sair deste dispositivo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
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
    marginBottom: 24,
  },
  button: {
    height: 48,
    borderRadius: 10,
    backgroundColor: '#B91C1C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

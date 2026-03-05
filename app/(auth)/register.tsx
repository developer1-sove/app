import { useSession } from '@/src/session/session-provider';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useSession();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!fullName.trim() || !normalizedEmail || !password) return;

    setLoading(true);
    setError(null);
    try {
      const result = await signUp({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
      });

      if (result.requiresEmailConfirmation) {
        router.replace({
          pathname: '/(auth)/email-confirmation',
          params: { email: result.email },
        });
        return;
      }

      router.replace('/(tabs)');
    } catch {
      setError('Não foi possível concluir o cadastro agora.');
    } finally {
      setLoading(false);
    }
  }

  const disabled = loading || !fullName.trim() || !email.trim() || !password;

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: undefined })}
      style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Criar conta</Text>
        <Text style={styles.subtitle}>Preencha os dados para começar.</Text>

        <TextInput
          autoCapitalize="words"
          autoCorrect={false}
          onChangeText={setFullName}
          placeholder="Nome completo"
          style={styles.input}
          value={fullName}
        />

        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="voce@exemplo.com"
          style={styles.input}
          value={email}
        />

        <TextInput
          onChangeText={setPassword}
          placeholder="Senha"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        <Pressable disabled={disabled} onPress={handleSubmit} style={[styles.button, disabled && styles.buttonDisabled]}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Criar conta</Text>}
        </Pressable>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.footer}>
          Já tem conta?{' '}
          <Link href="/(auth)/login" style={styles.link}>
            Entrar
          </Link>
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F8FA' },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, color: '#334155', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    height: 48,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  error: { marginTop: 12, color: '#B91C1C', fontSize: 14 },
  footer: { marginTop: 20, color: '#334155', fontSize: 14 },
  link: { color: '#0F172A', fontWeight: '600' },
});

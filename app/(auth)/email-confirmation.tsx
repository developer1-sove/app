import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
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
import { resendEmailConfirmation } from '@/src/api/auth-api';

export default function EmailConfirmationScreen() {
  const { email: emailParam } = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(emailParam?.trim().toLowerCase() ?? '');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const disabled = useMemo(() => loading || cooldown > 0 || !email.trim(), [cooldown, email, loading]);

  async function handleResend() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setLoading(true);
    setFeedback(null);
    try {
      const result = await resendEmailConfirmation({ email: normalizedEmail });
      setCooldown(result.cooldownSeconds);
      setFeedback({
        type: 'success',
        message: result.message,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Não foi possível reenviar agora. Tente novamente em instantes.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: undefined })}
      style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Confirme seu e-mail</Text>
        <Text style={styles.subtitle}>
          Para continuar, confirme seu cadastro no link enviado por e-mail. Se precisar, reenvie abaixo.
        </Text>

        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="voce@exemplo.com"
          style={styles.input}
          value={email}
        />

        <Pressable disabled={disabled} onPress={handleResend} style={[styles.button, disabled && styles.buttonDisabled]}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reenviar e-mail</Text>}
        </Pressable>

        {cooldown > 0 ? <Text style={styles.cooldown}>Você poderá reenviar novamente em {cooldown}s.</Text> : null}
        {feedback ? (
          <Text style={[styles.feedback, feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError]}>
            {feedback.message}
          </Text>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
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
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  button: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    height: 48,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  cooldown: {
    marginTop: 12,
    color: '#475569',
    fontSize: 13,
  },
  feedback: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  feedbackSuccess: {
    color: '#166534',
  },
  feedbackError: {
    color: '#B91C1C',
  },
});

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

export interface AuthUser {
  id: string;
  email: string | null;
}

export interface AuthResponse {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  tokenType: string;
  user: AuthUser;
  requiresEmailConfirmation: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResendConfirmationPayload {
  email: string;
}

export interface ResendConfirmationResponse {
  success: boolean;
  message: string;
  cooldownSeconds: number;
}

async function postJson<TResponse>(path: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const raw = await response.text();
  const json = raw ? (JSON.parse(raw) as TResponse | { message?: string }) : {};

  if (!response.ok) {
    const maybeError = json as { message?: string | string[] };
    const normalizedMessage = Array.isArray(maybeError.message)
      ? maybeError.message[0]
      : maybeError.message;
    throw new Error(normalizedMessage ?? 'Não foi possível processar a solicitação.');
  }

  return json as TResponse;
}

export function register(payload: RegisterPayload) {
  return postJson<AuthResponse>('/auth/register', payload);
}

export function login(payload: LoginPayload) {
  return postJson<AuthResponse>('/auth/login', payload);
}

export function resendEmailConfirmation(payload: ResendConfirmationPayload) {
  return postJson<ResendConfirmationResponse>('/auth/resend-confirmation', payload);
}

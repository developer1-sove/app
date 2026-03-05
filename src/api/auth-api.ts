import { httpRequest } from '@/src/api/http-client';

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

export function register(payload: RegisterPayload) {
  return httpRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export function login(payload: LoginPayload) {
  return httpRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export function resendEmailConfirmation(payload: ResendConfirmationPayload) {
  return httpRequest<ResendConfirmationResponse>('/auth/resend-confirmation', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

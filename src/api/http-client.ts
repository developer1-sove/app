const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

type AccessTokenResolver = () => string | null;
type UnauthorizedHandler = () => void;

let resolveAccessToken: AccessTokenResolver = () => null;
let handleUnauthorized: UnauthorizedHandler = () => {};
let unauthorizedHandled = false;

export function configureHttpClient(config: {
  getAccessToken: AccessTokenResolver;
  onUnauthorized: UnauthorizedHandler;
}) {
  resolveAccessToken = config.getAccessToken;
  handleUnauthorized = config.onUnauthorized;

  const token = resolveAccessToken();
  if (token) {
    unauthorizedHandled = false;
  }
}

export async function httpRequest<TResponse>(
  path: string,
  init: Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
    skipAuth?: boolean;
  } = {},
): Promise<TResponse> {
  const token = resolveAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...init.headers,
  };

  if (token && !init.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const raw = await response.text();
  const body = raw ? (JSON.parse(raw) as TResponse | { message?: string | string[] }) : null;

  if (response.status === 401) {
    if (!unauthorizedHandled) {
      unauthorizedHandled = true;
      handleUnauthorized();
    }
  }

  if (!response.ok) {
    const message = body && 'message' in body ? body.message : undefined;
    const normalizedMessage = Array.isArray(message) ? message[0] : message;
    throw new Error(normalizedMessage ?? 'Não foi possível processar a solicitação.');
  }

  return body as TResponse;
}

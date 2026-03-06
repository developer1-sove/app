const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

type AccessTokenResolver = () => string | null;
type UnauthorizedHandler = () => void;
type AuthBootstrapResolver = () => boolean;

type HttpErrorBody = {
  message?: string | string[];
  code?: string;
};

export class HttpRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'HttpRequestError';
    this.status = status;
    this.code = code;
  }
}

let resolveAccessToken: AccessTokenResolver = () => null;
let handleUnauthorized: UnauthorizedHandler = () => {};
let isAuthBootstrapComplete: AuthBootstrapResolver = () => false;
let unauthorizedHandled = false;

export function configureHttpClient(config: {
  getAccessToken: AccessTokenResolver;
  onUnauthorized: UnauthorizedHandler;
  isAuthBootstrapComplete: AuthBootstrapResolver;
}) {
  resolveAccessToken = config.getAccessToken;
  handleUnauthorized = config.onUnauthorized;
  isAuthBootstrapComplete = config.isAuthBootstrapComplete;

  const token = resolveAccessToken();
  if (token) {
    unauthorizedHandled = false;
  }
}

export function resetUnauthorizedHandling() {
  unauthorizedHandled = false;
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
  const body = raw ? (JSON.parse(raw) as TResponse | HttpErrorBody) : null;

  if (response.status === 401) {
    if (!isAuthBootstrapComplete()) {
      unauthorizedHandled = false;
    } else if (!unauthorizedHandled) {
      unauthorizedHandled = true;
      handleUnauthorized();
    }
  }

  if (!response.ok) {
    const message = body && 'message' in body ? body.message : undefined;
    const code = body && 'code' in body ? body.code : undefined;
    const normalizedMessage = Array.isArray(message) ? message[0] : message;
    throw new HttpRequestError(
      normalizedMessage ?? 'Não foi possível processar a solicitação.',
      response.status,
      code,
    );
  }

  return body as TResponse;
}

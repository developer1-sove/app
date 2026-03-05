import { HttpRequestError } from '@/src/api/http-client';

export type InvitationFlowStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'EXPIRED'
  | 'INVALID'
  | 'ALREADY_ACCEPTED';

export interface InvitationFlowResult {
  status: InvitationFlowStatus;
  message: string;
}

const statusMessages: Record<InvitationFlowStatus, string> = {
  PENDING: 'Convite válido e pendente.',
  ACCEPTED: 'Convite aceito com sucesso.',
  EXPIRED: 'Este convite expirou.',
  INVALID: 'Este convite é inválido.',
  ALREADY_ACCEPTED: 'Este convite já foi aceito anteriormente.',
};

export function extractInvitationToken(input: string): string | null {
  const normalized = input.trim();
  if (!normalized) {
    return null;
  }

  if (!normalized.includes('://')) {
    return normalized;
  }

  try {
    const url = new URL(normalized);
    const token = url.searchParams.get('token') ?? url.searchParams.get('code');
    return token?.trim() || null;
  } catch {
    return null;
  }
}

export function mapInvitationAcceptError(error: unknown): InvitationFlowResult {
  if (error instanceof HttpRequestError) {
    switch (error.code) {
      case 'INVITATION_EXPIRED':
        return { status: 'EXPIRED', message: statusMessages.EXPIRED };
      case 'INVITATION_NOT_PENDING':
        return { status: 'ALREADY_ACCEPTED', message: statusMessages.ALREADY_ACCEPTED };
      case 'INVITATION_NOT_FOUND':
        return { status: 'INVALID', message: statusMessages.INVALID };
      case 'INVITATION_EMAIL_MISMATCH':
        return {
          status: 'INVALID',
          message: 'Este convite pertence a outro e-mail autenticado.',
        };
      default:
        break;
    }
  }

  const message = error instanceof Error ? error.message.toLowerCase() : '';

  if (message.includes('expirado')) {
    return { status: 'EXPIRED', message: statusMessages.EXPIRED };
  }

  if (message.includes('não está pendente') || message.includes('nao esta pendente')) {
    return { status: 'ALREADY_ACCEPTED', message: statusMessages.ALREADY_ACCEPTED };
  }

  if (message.includes('não encontrado') || message.includes('nao encontrado')) {
    return { status: 'INVALID', message: statusMessages.INVALID };
  }

  if (message.includes('outro e-mail') || message.includes('outro email')) {
    return {
      status: 'INVALID',
      message: 'Este convite pertence a outro e-mail autenticado.',
    };
  }

  return {
    status: 'INVALID',
    message: 'Não foi possível validar o convite agora.',
  };
}

export function acceptedInvitationResult(message?: string): InvitationFlowResult {
  return { status: 'ACCEPTED', message: message ?? statusMessages.ACCEPTED };
}

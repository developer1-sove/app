import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { AuthService } from './auth.service';

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}));

describe('AuthService', () => {
  const authClientMock = {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      resend: jest.fn(),
    },
  };

  const prismaMock = {
    user: {
      upsert: jest.fn(),
    },
  };

  const configServiceMock = {
    getOrThrow: jest.fn((key: string) => {
      if (key === 'SUPABASE_URL') return 'http://localhost:54321';
      if (key === 'SUPABASE_ANON_KEY') return 'anon-key';
      return 'value';
    }),
  } as unknown as ConfigService;

  const registerDto = {
    fullName: 'Ana Silva',
    email: 'ana@example.com',
    password: 'StrongPass123',
  };

  const loginDto = {
    email: 'ana@example.com',
    password: 'StrongPass123',
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    (createClient as jest.Mock).mockReturnValue(authClientMock);
    service = new AuthService(prismaMock as never, configServiceMock);
  });

  describe('register (AUTH-01, AUTH-02)', () => {
    it('deve cadastrar e retornar tokens quando sessão existir', async () => {
      authClientMock.auth.signUp.mockResolvedValue({
        data: {
          user: { id: 'user-1', email: registerDto.email },
          session: {
            access_token: 'access-token',
            refresh_token: 'refresh-token',
            token_type: 'bearer',
          },
        },
        error: null,
      });
      prismaMock.user.upsert.mockResolvedValue({});

      const result = await service.register(registerDto);

      expect(authClientMock.auth.signUp).toHaveBeenCalledWith({
        email: registerDto.email,
        password: registerDto.password,
        options: {
          data: {
            full_name: registerDto.fullName,
          },
        },
      });
      expect(result.requiresEmailConfirmation).toBe(false);
      expect(result.accessToken).toBe('access-token');
      expect(result.expiresIn).toBeNull();
      expect(result.tokenType).toBe('bearer');
      expect(result.user.email).toBe(registerDto.email);
    });

    it('deve marcar confirmação de e-mail pendente quando sessão não existir', async () => {
      authClientMock.auth.signUp.mockResolvedValue({
        data: {
          user: { id: 'user-2', email: registerDto.email },
          session: null,
        },
        error: null,
      });
      prismaMock.user.upsert.mockResolvedValue({});

      const result = await service.register(registerDto);

      expect(result.requiresEmailConfirmation).toBe(true);
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.expiresIn).toBeNull();
      expect(result.tokenType).toBe('bearer');
    });

    it('deve lançar UnauthorizedException amigável quando Supabase falhar no cadastro', async () => {
      authClientMock.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'sign up failed' },
      });

      await expect(service.register(registerDto)).rejects.toThrow(
        new UnauthorizedException('Não foi possível concluir o cadastro.'),
      );
    });
  });

  describe('login (AUTH-03)', () => {
    it('deve autenticar com credenciais válidas', async () => {
      authClientMock.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: {
            id: 'user-1',
            email: loginDto.email,
            user_metadata: { full_name: 'Ana Silva' },
          },
          session: {
            access_token: 'access-token',
            refresh_token: 'refresh-token',
            token_type: 'bearer',
            expires_in: 3600,
          },
        },
        error: null,
      });
      prismaMock.user.upsert.mockResolvedValue({});

      const result = await service.login(loginDto);

      expect(authClientMock.auth.signInWithPassword).toHaveBeenCalledWith({
        email: loginDto.email,
        password: loginDto.password,
      });
      expect(result.accessToken).toBe('access-token');
      expect(result.expiresIn).toBe(3600);
      expect(result.requiresEmailConfirmation).toBe(false);
      expect(result.user.id).toBe('user-1');
    });

    it('deve lançar UnauthorizedException amigável quando credenciais forem inválidas', async () => {
      authClientMock.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'invalid credentials' },
      });

      await expect(service.login(loginDto)).rejects.toThrow(
        new UnauthorizedException('E-mail ou senha inválidos.'),
      );
    });
  });

  describe('sessão e logout (AUTH-04)', () => {
    it.todo('deve tratar sessão expirada e exigir novo login');
    it.todo('deve realizar logout lógico com limpeza de sessão no cliente');
  });

  describe('resend confirmation (AUTH-02)', () => {
    it('deve reenviar confirmação e retornar resposta idempotente', async () => {
      authClientMock.auth.resend.mockResolvedValue({
        data: {},
        error: null,
      });

      const result = await service.resendConfirmation({ email: 'ana@example.com' });

      expect(authClientMock.auth.resend).toHaveBeenCalledWith({
        type: 'signup',
        email: 'ana@example.com',
      });
      expect(result.success).toBe(true);
      expect(result.message).toBe('Se o e-mail existir, enviaremos uma nova confirmação em instantes.');
      expect(result.cooldownSeconds).toBe(60);
    });

    it('deve respeitar cooldown sem chamar o provedor novamente', async () => {
      authClientMock.auth.resend.mockResolvedValue({
        data: {},
        error: null,
      });

      await service.resendConfirmation({ email: 'ana@example.com' });
      const result = await service.resendConfirmation({ email: 'ana@example.com' });

      expect(authClientMock.auth.resend).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.cooldownSeconds).toBeGreaterThan(0);
      expect(result.cooldownSeconds).toBeLessThanOrEqual(60);
    });
  });
});

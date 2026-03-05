import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { createClient } from '@supabase/supabase-js';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  private readonly supabaseAuthClient;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.supabaseAuthClient = createClient(
      this.configService.getOrThrow<string>('SUPABASE_URL'),
      this.configService.getOrThrow<string>('SUPABASE_ANON_KEY'),
    );
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const { data, error } = await this.supabaseAuthClient.auth.signUp({
      email: dto.email,
      password: dto.password,
      options: {
        data: {
          full_name: dto.fullName,
        },
      },
    });

    if (error || !data.user) {
      throw new UnauthorizedException('Não foi possível concluir o cadastro.');
    }

    await this.prisma.user.upsert({
      where: { supabaseAuthId: data.user.id },
      create: {
        supabaseAuthId: data.user.id,
        email: dto.email,
        fullName: dto.fullName,
      },
      update: {
        email: dto.email,
        fullName: dto.fullName,
      },
    });

    return {
      accessToken: data.session?.access_token ?? null,
      refreshToken: data.session?.refresh_token ?? null,
      expiresIn: data.session?.expires_in ?? null,
      tokenType: data.session?.token_type ?? 'bearer',
      requiresEmailConfirmation: !data.session,
      user: {
        id: data.user.id,
        email: data.user.email ?? dto.email,
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const { data, error } =
      await this.supabaseAuthClient.auth.signInWithPassword({
        email: dto.email,
        password: dto.password,
      });

    if (error || !data.user || !data.session) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    await this.prisma.user.upsert({
      where: { supabaseAuthId: data.user.id },
      create: {
        supabaseAuthId: data.user.id,
        email: data.user.email ?? dto.email,
        fullName: (data.user.user_metadata?.full_name as string | undefined) ?? dto.email,
      },
      update: {
        email: data.user.email ?? dto.email,
      },
    });

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      tokenType: data.session.token_type,
      expiresIn: data.session.expires_in,
      requiresEmailConfirmation: false,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    };
  }
}

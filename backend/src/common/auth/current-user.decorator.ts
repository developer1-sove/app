import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SupabaseJwtUser } from './supabase-user.interface';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SupabaseJwtUser => {
    const request = ctx.switchToHttp().getRequest<{ user: SupabaseJwtUser }>();
    return request.user;
  },
);

import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { SupabaseAuthGuard } from '../common/auth/supabase-auth.guard';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { SupabaseJwtUser } from '../common/auth/supabase-user.interface';

@Controller('workspaces')
@UseGuards(SupabaseAuthGuard)
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Get()
  list(@CurrentUser() user: SupabaseJwtUser) {
    return this.workspacesService.listByUser(user.id);
  }

  @Post()
  create(@CurrentUser() user: SupabaseJwtUser, @Body() dto: CreateWorkspaceDto) {
    return this.workspacesService.create(user.id, dto, user.email);
  }
}

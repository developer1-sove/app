import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { SupabaseAuthGuard } from '../common/auth/supabase-auth.guard';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { SupabaseJwtUser } from '../common/auth/supabase-user.interface';
import {
  AcceptInvitationDto,
  CreateInvitationDto,
} from './dto/create-invitation.dto';
import { WorkspaceInvitationsService } from './workspace-invitations.service';

@Controller('workspaces')
@UseGuards(SupabaseAuthGuard)
export class WorkspacesController {
  constructor(
    private readonly workspacesService: WorkspacesService,
    private readonly workspaceInvitationsService: WorkspaceInvitationsService,
  ) {}

  @Get()
  list(@CurrentUser() user: SupabaseJwtUser) {
    return this.workspacesService.listByUser(user.id);
  }

  @Post()
  create(@CurrentUser() user: SupabaseJwtUser, @Body() dto: CreateWorkspaceDto) {
    return this.workspacesService.create(user.id, dto, user.email);
  }

  @Post(':workspaceId/invitations')
  createInvitation(
    @CurrentUser() user: SupabaseJwtUser,
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateInvitationDto,
  ) {
    return this.workspaceInvitationsService.createInvitation(workspaceId, user.id, dto);
  }

  @Get(':workspaceId/invitations')
  listInvitations(@CurrentUser() user: SupabaseJwtUser, @Param('workspaceId') workspaceId: string) {
    return this.workspaceInvitationsService.listInvitations(workspaceId, user.id);
  }

  @Post('invitations/accept')
  acceptInvitation(@CurrentUser() user: SupabaseJwtUser, @Body() dto: AcceptInvitationDto) {
    return this.workspaceInvitationsService.acceptInvitation(dto.token, user.id, user.email);
  }
}

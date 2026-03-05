import { Module } from '@nestjs/common';
import { WorkspacesController } from './workspaces.controller';
import { WorkspacesService } from './workspaces.service';
import { WorkspaceInvitationsService } from './workspace-invitations.service';
import { WorkspaceAccessService } from './workspace-access.service';

@Module({
  controllers: [WorkspacesController],
  providers: [WorkspacesService, WorkspaceInvitationsService, WorkspaceAccessService],
})
export class WorkspacesModule {}

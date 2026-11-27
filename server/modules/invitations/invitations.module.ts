import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Invitation } from "./entities/invitation.entity";
import { InvitationsController } from "./invitations.controller";
import { ChurchInviteController } from "./church-invite.controller";
import { InvitationsService } from "./invitations.service";
import { ManagersController } from "./managers.controller";
import { ManagersService } from "./managers.service";
import { ChurchAdmin } from "../churches/entities/church-admin.entity";
import { User } from "../users/entities/user.entity";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [TypeOrmModule.forFeature([Invitation, ChurchAdmin, User]), AuthModule],
  controllers: [InvitationsController, ChurchInviteController, ManagersController],
  providers: [InvitationsService, ManagersService],
  exports: [InvitationsService],
})
export class InvitationsModule {}

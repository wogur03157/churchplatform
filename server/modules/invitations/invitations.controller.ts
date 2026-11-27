import { Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from "@nestjs/common";
import { InvitationsService } from "./invitations.service";
import { LoginGuard } from "../auth/guards/login.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { User } from "../users/entities/user.entity";

@Controller("invitations")
export class InvitationsController {
  constructor(
    @Inject(InvitationsService)
    private readonly invitationsService: InvitationsService,
  ) {}

  @Get(":token")
  findOne(@Param("token") token: string) {
    return this.invitationsService.findByToken(token);
  }

  @Post(":token/accept")
  @HttpCode(200)
  @UseGuards(LoginGuard) // 아직 관리자가 아닌 사용자도 수락할 수 있어야 함
  accept(@Param("token") token: string, @CurrentUser() user: User) {
    return this.invitationsService.accept(token, user);
  }
}

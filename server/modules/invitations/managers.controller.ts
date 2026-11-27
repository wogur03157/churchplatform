import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/guards/admin.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { User } from "../users/entities/user.entity";
import { ManagersService } from "./managers.service";

/** 교회 어드민 "관리자" 메뉴 API. 조회는 관리자 누구나, 초대·내보내기·소유자 넘기기는 소유자만. */
@Controller("managers")
@UseGuards(AdminGuard)
export class ManagersController {
  constructor(@Inject(ManagersService) private readonly service: ManagersService) {}

  @Get() overview(@CurrentUser() user: User) { return this.service.overview(user); }

  @Post("invites") invite(@CurrentUser() user: User, @Body() body: { email?: string }) {
    return this.service.createInvite(user, body.email ?? "");
  }

  @Delete("invites/:id") cancelInvite(@CurrentUser() user: User, @Param("id", ParseIntPipe) id: number) {
    return this.service.cancelInvite(user, id);
  }

  @Delete(":id") remove(@CurrentUser() user: User, @Param("id", ParseIntPipe) id: number) {
    return this.service.removeAdmin(user, id);
  }

  @Post(":id/transfer-owner") transfer(@CurrentUser() user: User, @Param("id", ParseIntPipe) id: number) {
    return this.service.transferOwner(user, id);
  }
}

import { BadRequestException, Body, Controller, Get, Inject, Param, Patch, UseGuards } from "@nestjs/common";
import { SiteConfigService } from "./site-config.service";
import { AdminGuard } from "../auth/guards/admin.guard";

/**
 * 사이트 설정(교회 정보 등). 읽기는 공개(홈페이지가 사용), 수정은 교회 관리자만.
 * 2026-11-28: 수정에 권한 확인이 없던 문제 수정 (교회 정보 수정 메뉴 작업 중 발견)
 */
@Controller("site-config")
export class SiteConfigController {
  constructor(@Inject(SiteConfigService) private readonly service: SiteConfigService) {}

  @Get() findAll() { return this.service.findAll(); }

  @Patch(":key") @UseGuards(AdminGuard)
  update(@Param("key") key: string, @Body("value") value: unknown) {
    if (!/^[a-z0-9_]{1,100}$/.test(key)) throw new BadRequestException("설정 이름이 올바르지 않습니다");
    const text = typeof value === "string" ? value : "";
    if (text.length > 20000) throw new BadRequestException("값이 너무 깁니다");
    return this.service.upsert(key, text);
  }
}

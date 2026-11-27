import { Body, Controller, Get, Inject, Post, Query, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/guards/admin.guard";
import { FormSubmissionsService } from "./form-submissions.service";

@Controller("form-submissions")
export class FormSubmissionsController {
  constructor(@Inject(FormSubmissionsService) private readonly service: FormSubmissionsService) {}

  // 신청 내역(기도 요청 포함)은 관리자만 조회
  @Get() @UseGuards(AdminGuard)
  findAll(@Query("formType") formType?: string) { return this.service.findAll(formType); }

  // 공개 신청폼 제출
  @Post() create(@Body() body: any) { return this.service.create(body); }
}

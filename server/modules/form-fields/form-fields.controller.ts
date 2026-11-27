import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { FormFieldsService } from "./form-fields.service";
import { AdminGuard } from "../auth/guards/admin.guard";
import { OptionalAuthGuard } from "../auth/guards/optional-auth.guard";

@Controller("form-fields")
@UseGuards(OptionalAuthGuard)
export class FormFieldsController {
  constructor(@Inject(FormFieldsService) private readonly service: FormFieldsService) {}

  @Get() findAll(@Query("activeOnly") activeOnly?: string, @Query("formType") formType?: string) {
    return this.service.findAll(activeOnly === "true", formType);
  }
  @Get(":id") findOne(@Param("id", ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Post() @UseGuards(AdminGuard) create(@Body() body: any) { return this.service.create(body); }
  @Patch(":id") @UseGuards(AdminGuard) update(@Param("id", ParseIntPipe) id: number, @Body() body: any) { return this.service.update(id, body); }
  @Delete(":id") @UseGuards(AdminGuard) remove(@Param("id", ParseIntPipe) id: number) { return this.service.remove(id); }
}

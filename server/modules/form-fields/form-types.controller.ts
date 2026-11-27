import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/guards/admin.guard";
import { FormTypesService } from "./form-types.service";

@Controller("form-types")
export class FormTypesController {
  constructor(@Inject(FormTypesService) private readonly service: FormTypesService) {}

  @Get() findAll(@Query("activeOnly") activeOnly?: string) {
    return this.service.findAll(activeOnly === "true");
  }

  @Post() @UseGuards(AdminGuard) create(@Body() body: any) { return this.service.create(body); }

  @Patch(":id") @UseGuards(AdminGuard)
  update(@Param("id", ParseIntPipe) id: number, @Body() body: any) { return this.service.update(id, body); }

  @Delete(":id") @UseGuards(AdminGuard)
  remove(@Param("id", ParseIntPipe) id: number) { return this.service.remove(id); }
}

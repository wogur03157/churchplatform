import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FormField } from "./entities/form-field.entity";
import { FormType } from "./entities/form-type.entity";
import { FormTypesController } from "./form-types.controller";
import { FormTypesService } from "./form-types.service";
import { FormFieldsController } from "./form-fields.controller";
import { FormFieldsService } from "./form-fields.service";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [TypeOrmModule.forFeature([FormField, FormType]), AuthModule],
  controllers: [FormFieldsController, FormTypesController],
  providers: [FormFieldsService, FormTypesService],
  exports: [FormFieldsService, FormTypesService],
})
export class FormFieldsModule {}

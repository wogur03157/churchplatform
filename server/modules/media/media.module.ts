import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Media } from "./entities/media.entity";
import { MediaCategory } from "./entities/media-category.entity";
import { MediaService } from "./media.service";

@Module({
  imports: [TypeOrmModule.forFeature([Media, MediaCategory])],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}

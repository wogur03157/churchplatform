import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { StorageModule } from "../storage/storage.module";
import { BoardsController } from "./boards.controller";
import { BoardsService } from "./boards.service";
import { Board } from "./entities/board.entity";
import { Post } from "./entities/post.entity";
import { PostMedia } from "./entities/post-media.entity";

/** 게시판 공통 구조(교회소식·사역갤러리). 근거: 2차 결정 Q11, 3차 결정 5-7 */
@Module({
  imports: [TypeOrmModule.forFeature([Board, Post, PostMedia]), AuthModule, StorageModule],
  controllers: [BoardsController],
  providers: [BoardsService],
})
export class BoardsModule {}

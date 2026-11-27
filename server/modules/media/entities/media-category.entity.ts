import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

/**
 * 영상·이미지 분류. 메뉴(content_categories)와 분리된 전용 테이블입니다.
 * 구조: 루트 1개(slug "media") + 그 아래 분류(depth 2). 근거: 2차 결정 Q10, 3차 결정 5-3
 */
@Entity("media_categories")
@Unique(["parentId", "slug"])
export class MediaCategory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int", nullable: true })
  churchId!: number | null;

  @Column({ type: "int", nullable: true })
  parentId!: number | null;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ type: "varchar", length: 120 })
  slug!: string;

  @Column({ type: "tinyint" })
  depth!: 1 | 2 | 3;

  @Column({ type: "int", default: 0 })
  sortOrder!: number;

  /** 이 분류를 쓰는 미디어 종류. 영상 화면·이미지 화면에서 각자 해당 분류만 보입니다(NULL = 둘 다). */
  @Column({ type: "enum", enum: ["video", "image"], nullable: true })
  mediaType!: "video" | "image" | null;

  @Column({ type: "enum", enum: ["active", "hidden"], default: "active" })
  status!: "active" | "hidden";

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

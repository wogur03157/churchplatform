import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn,
} from "typeorm";
import { Board } from "./board.entity";
import { PostMedia } from "./post-media.entity";

/**
 * 블록형 본문(사역갤러리). 공개 화면은 client/src/components/blocks/PostBlocks.tsx가 그립니다.
 * - text: 소제목(선택) + 내용
 * - images: 이미지 1장 또는 여러 장(슬라이드)
 * - youtube: 유튜브 영상
 * - quote: 인용·말씀
 */
export type PostBlock =
  | { type: "text"; heading?: string; body: string }
  | { type: "images"; urls: string[] }
  | { type: "youtube"; url: string }
  | { type: "quote"; text: string; source?: string };

@Entity("posts")
export class Post {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: "int" }) boardId!: number;
  @ManyToOne(() => Board, { onDelete: "CASCADE" })
  @JoinColumn({ name: "boardId" })
  board!: Board;
  @Column({ type: "varchar", length: 50, nullable: true }) category!: string | null;
  @Column({ type: "varchar", length: 200 }) title!: string;
  /** 목록 카드 설명 · 상세 첫 문단 */
  @Column({ type: "text", nullable: true }) summary!: string | null;
  /** 대표 이미지(목록 카드). 교회소식은 비워 두면 첫 번째 이미지 */
  @Column({ type: "varchar", length: 1024, nullable: true }) thumbnailUrl!: string | null;
  @Column({ type: "json", nullable: true }) blocks!: PostBlock[] | null;
  @Column({ type: "date" }) postDate!: string;
  @Column({ type: "enum", enum: ["published", "draft"], default: "draft" }) status!: "published" | "draft";
  @Column({ type: "int", nullable: true }) createdBy!: number | null;
  @OneToMany(() => PostMedia, (m) => m.post)
  media!: PostMedia[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}

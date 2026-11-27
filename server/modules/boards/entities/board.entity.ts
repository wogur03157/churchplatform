import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

/**
 * 게시판 목록. 게시판 타입만 바꿔 같은 구조로 씁니다. 근거: 2차 결정 Q11, 3차 결정 5-7
 * - notice: 보드형 (교회소식: 이미지 여러 장 중심)
 * - gallery: 블록형 (사역갤러리: 본문 = 블록 목록)
 */
export type BoardType = "notice" | "gallery";

@Entity("boards")
export class Board {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: "int", nullable: true }) churchId!: number | null;
  @Column({ type: "varchar", length: 50, unique: true }) key!: string;
  @Column({ type: "varchar", length: 100 }) name!: string;
  @Column({ type: "enum", enum: ["notice", "gallery"] }) type!: BoardType;
  /** 분류 목록 (공개 화면 필터 탭) */
  @Column({ type: "json", nullable: true }) categories!: string[] | null;
  @Column({ type: "enum", enum: ["active", "inactive"], default: "active" }) status!: "active" | "inactive";
  @Column({ type: "int", default: 0 }) displayOrder!: number;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}

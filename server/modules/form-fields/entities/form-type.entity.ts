import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

/**
 * 폼 종류 목록. 폼 설정 탭·신청 내역 탭·팝업 "연결할 폼"이 모두 이 목록을 씁니다.
 * - kind "fields": form_fields 항목으로 그리는 폼 (문의 신청, 팝업 신청서 등)
 * - kind "prayer": 기도의 집 모달처럼 화면이 고정된 폼 (항목 편집 없음)
 * - isSystem: 코드에서 쓰는 폼. key 변경·삭제 불가
 * 근거: 2차 결정 Q5·Q6, 3차 결정 5-2
 */
@Entity("form_types")
export class FormType {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: "int", nullable: true }) churchId!: number | null;
  @Column({ type: "varchar", length: 50, unique: true }) key!: string;
  @Column({ type: "varchar", length: 100 }) name!: string;
  @Column({ type: "text", nullable: true }) description!: string | null;
  @Column({ type: "enum", enum: ["fields", "prayer"], default: "fields" }) kind!: "fields" | "prayer";
  @Column({ type: "tinyint", default: 0 }) isSystem!: number;
  @Column({ type: "enum", enum: ["active", "inactive"], default: "active" }) status!: "active" | "inactive";
  @Column({ type: "int", default: 0 }) displayOrder!: number;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}

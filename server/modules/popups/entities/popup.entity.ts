import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("popups")
export class Popup {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int", nullable: true })
  churchId!: number | null;

  @Column({ type: "varchar", length: 255 })
  title!: string;

  @Column({ type: "varchar", length: 512, nullable: true })
  imageKey!: string | null;

  @Column({ type: "varchar", length: 1024, nullable: true })
  imageUrl!: string | null;

  @Column({ type: "varchar", length: 1024, nullable: true })
  linkUrl!: string | null;

  /** 연결할 폼(form_types.key). 있으면 팝업에 "신청하기" 버튼이 생기고 공통 폼 모달이 열립니다. 근거: 3차 결정 5-2 */
  @Column({ type: "varchar", length: 50, nullable: true })
  formType!: string | null;

  @Column({ type: "timestamp", nullable: true })
  startDate!: Date | null;

  @Column({ type: "timestamp", nullable: true })
  endDate!: Date | null;

  @Column({ type: "enum", enum: ["active", "inactive"], default: "inactive" })
  status!: "active" | "inactive";

  @Column({ type: "int" })
  createdBy!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";

@Entity("church_admins")
@Unique(["churchId", "userId"])
export class ChurchAdmin {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  churchId!: number;

  @Column({ type: "int" })
  userId!: number;

  /** 교회 관리자 권한. 소유자 1명(초대·삭제·소유자 넘기기), 나머지는 편집자(내용 수정). 근거: 3차 결정 5-5 */
  @Column({ type: "enum", enum: ["owner", "editor"], default: "editor" })
  role!: "owner" | "editor";

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

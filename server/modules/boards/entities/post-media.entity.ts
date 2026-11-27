import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Post } from "./post.entity";

/** 글에 붙는 이미지 여러 장(교회소식 주보·포스터). 순서는 sortOrder. */
@Entity("post_media")
export class PostMedia {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: "int" }) postId!: number;
  @ManyToOne(() => Post, (p) => p.media, { onDelete: "CASCADE" })
  @JoinColumn({ name: "postId" })
  post!: Post;
  @Column({ type: "varchar", length: 1024 }) url!: string;
  @Column({ type: "varchar", length: 255, nullable: true }) altText!: string | null;
  @Column({ type: "int", default: 0 }) sortOrder!: number;
  @CreateDateColumn() createdAt!: Date;
}

#!/usr/bin/env node
/**
 * 부서·행복한대학 초기 사진을 어드민 "이미지"(media 테이블)에 등록합니다.
 * 등록 후에는 공개 슬라이드가 DB 사진을 보여 주고, 어드민에서 추가·삭제·순서 변경을 할 수 있습니다.
 *
 * - 원본: seed/photos/ (웹에 공개되지 않는 초기 데이터 원본, 이 스크립트만 읽음)
 * - 파일: seed/photos/... → uploads/images/seed/<분류>/NN.jpg 로 복사 (이미 있으면 건너뜀)
 *   (Oracle Object Storage 연동 후에는 uploads 대신 스토리지에 올리도록 바꿉니다)
 * - DB: 같은 url의 이미지가 없을 때만 추가 (여러 번 실행해도 중복 없음)
 * - 분류(dept-*, happy-university)는 서버가 시작할 때 만듭니다. 서버를 한 번 띄운 뒤 실행하세요.
 *
 * 사용법 (프로젝트 루트에서, .env의 DATABASE_URL 사용)
 *   node scripts/seed-category-photos.mjs --dry-run   # 무엇을 할지만 출력
 *   node scripts/seed-category-photos.mjs             # 실행
 *   node scripts/seed-category-photos.mjs --uploaded-by=30   # 업로더 사용자 id 지정 (기본 0)
 *
 * 근거: 피드백 체크리스트 ⑤, 2026-11-28 사용자 요청("지금 있는 이미지로 세팅, 업로드 폴더 사용")
 */
import "dotenv/config";
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import mysql from "mysql2/promise";

const ROOT = process.cwd();
const DRY_RUN = process.argv.includes("--dry-run");
const uploadedByArg = process.argv.find((a) => a.startsWith("--uploaded-by="));
const UPLOADED_BY = uploadedByArg ? Number(uploadedByArg.split("=")[1]) || 0 : 0;

const SOURCES = [
  { slug: "dept-toddler", dir: "seed/photos/departments/toddler" },
  { slug: "dept-kindergarten", dir: "seed/photos/departments/kindergarten" },
  { slug: "dept-elementary", dir: "seed/photos/departments/elementary" },
  { slug: "dept-youth", dir: "seed/photos/departments/youth" },
  { slug: "dept-young-adult", dir: "seed/photos/departments/young-adult" },
  { slug: "happy-university", dir: "seed/photos/neighbor/happy-university" },
];

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL이 없습니다 (.env 확인)");
  process.exit(1);
}

const conn = await mysql.createConnection({ uri: url, charset: "utf8mb4" });
let copied = 0;
let inserted = 0;
let skipped = 0;

try {
  const [[root]] = await conn.query("SELECT id FROM media_categories WHERE parentId IS NULL AND slug = 'media'");
  if (!root) throw new Error("media_categories에 루트(media)가 없습니다. admin_phase1_media.sql 실행 후 서버를 한 번 띄워 주세요.");

  for (const src of SOURCES) {
    const [[cat]] = await conn.query("SELECT id, name FROM media_categories WHERE parentId = ? AND slug = ?", [root.id, src.slug]);
    if (!cat) throw new Error(`분류 ${src.slug}가 없습니다. 새 서버 코드로 서버를 한 번 띄워 주세요.`);

    const files = (await readdir(join(ROOT, src.dir))).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
    const destDir = join(ROOT, "uploads/images/seed", src.slug);
    if (!DRY_RUN) await mkdir(destDir, { recursive: true });

    for (const [i, file] of files.entries()) {
      const fileKey = `images/seed/${src.slug}/${file}`;
      const fileUrl = `/uploads/${fileKey}`;
      const destPath = join(destDir, file);
      const { size } = await stat(join(ROOT, src.dir, file));

      if (!existsSync(destPath)) {
        if (!DRY_RUN) await copyFile(join(ROOT, src.dir, file), destPath);
        copied += 1;
      }

      const [[exists]] = await conn.query("SELECT id FROM media WHERE mediaType = 'image' AND url = ?", [fileUrl]);
      if (exists) {
        skipped += 1;
        continue;
      }
      const title = `${cat.name} ${i + 1}`;
      console.log(`${DRY_RUN ? "[dry-run] " : ""}추가: ${title} → ${fileUrl}`);
      if (!DRY_RUN) {
        await conn.query(
          `INSERT INTO media (mediaType, categoryId, title, description, fileKey, url, mimeType, fileSize,
                              uploadedBy, status, displayOrder, showOnHome, altText)
           VALUES ('image', ?, ?, '', ?, ?, ?, ?, ?, 'published', ?, 0, ?)`,
          [cat.id, title, fileKey, fileUrl, /\.png$/i.test(file) ? "image/png" : "image/jpeg", size, UPLOADED_BY, (i + 1) * 10, title],
        );
      }
      inserted += 1;
    }
  }
  console.log(`\n${DRY_RUN ? "[dry-run] " : ""}파일 복사 ${copied}개, DB 추가 ${inserted}개, 이미 있음 ${skipped}개`);
} finally {
  await conn.end();
}

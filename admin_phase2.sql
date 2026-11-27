-- =====================================================================
-- 어드민 2단계: 폼 종류·팝업 폼 연결·게시판
-- 근거: 2차 결정 Q5·Q6·Q11, 3차 결정 5-2·5-7 (z_docs/admin-plan-2026-11.md)
--
-- 실행 순서: ① 백업(파일 크기 확인) → ② 변경 → ③ 검증
-- 1단계 admin_phase1_media.sql을 먼저 실행한 뒤에 실행하세요.
-- 이 SQL을 실행한 뒤에 새 서버 코드를 배포하세요.
-- =====================================================================

-- ① 백업 (서버 셸에서) — 파일이 비어 있지 않은지 꼭 확인
-- mysqldump <DB이름> form_fields form_submissions popups media_categories > backup_admin_phase2.sql
-- ls -la backup_admin_phase2.sql

-- ② 변경

-- 2-1. 폼 종류 목록 (폼 설정 탭·신청 내역 탭·팝업 연결할 폼)
CREATE TABLE IF NOT EXISTS form_types (
  id int NOT NULL AUTO_INCREMENT,
  churchId int DEFAULT NULL,
  `key` varchar(50) NOT NULL,
  name varchar(100) NOT NULL,
  description text,
  kind enum('fields','prayer') NOT NULL DEFAULT 'fields',
  isSystem tinyint NOT NULL DEFAULT 0,
  status enum('active','inactive') NOT NULL DEFAULT 'active',
  displayOrder int NOT NULL DEFAULT 0,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY UQ_form_types_key (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 기본 폼 (서버도 시작할 때 없으면 만듭니다)
INSERT IGNORE INTO form_types (`key`, name, description, kind, isSystem, displayOrder) VALUES
  ('new-member', '문의 신청', '새가족 페이지 문의 신청', 'fields', 1, 10),
  ('prayer', '기도 요청', '플로팅 버튼 ''고민이 있나요?'' 기도의 집', 'prayer', 1, 20),
  ('consultation', '온라인 상담', '가나안 온라인 상담 (보관 페이지)', 'fields', 1, 30),
  ('registration', '온라인 등록', '가나안 온라인 등록 (보관 페이지)', 'fields', 1, 40);

-- 2-2. 팝업에 연결할 폼
ALTER TABLE popups ADD COLUMN formType varchar(50) NULL AFTER linkUrl;

-- 2-3. 게시판 공통 구조 (교회소식 = notice 보드형, 사역갤러리 = gallery 블록형)
--      새 테이블만 만듭니다. 기존 announcements(공지사항, 보관 메뉴)는 그대로 둡니다.
CREATE TABLE IF NOT EXISTS boards (
  id int NOT NULL AUTO_INCREMENT,
  churchId int DEFAULT NULL,
  `key` varchar(50) NOT NULL,
  name varchar(100) NOT NULL,
  type enum('notice','gallery') NOT NULL,
  categories json DEFAULT NULL,
  status enum('active','inactive') NOT NULL DEFAULT 'active',
  displayOrder int NOT NULL DEFAULT 0,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY UQ_boards_key (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id int NOT NULL AUTO_INCREMENT,
  boardId int NOT NULL,
  category varchar(50) DEFAULT NULL,
  title varchar(200) NOT NULL,
  summary text,
  thumbnailUrl varchar(1024) DEFAULT NULL,
  blocks json DEFAULT NULL,
  postDate date NOT NULL,
  status enum('published','draft') NOT NULL DEFAULT 'draft',
  createdBy int DEFAULT NULL,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY IDX_posts_board_date (boardId, postDate),
  CONSTRAINT FK_posts_board FOREIGN KEY (boardId) REFERENCES boards (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_media (
  id int NOT NULL AUTO_INCREMENT,
  postId int NOT NULL,
  url varchar(1024) NOT NULL,
  altText varchar(255) DEFAULT NULL,
  sortOrder int NOT NULL DEFAULT 0,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY IDX_post_media_post (postId),
  CONSTRAINT FK_post_media_post FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 기본 게시판 (서버도 시작할 때 없으면 만듭니다)
INSERT IGNORE INTO boards (`key`, name, type, categories, displayOrder) VALUES
  ('notice', '교회소식', 'notice', JSON_ARRAY('주보', '포스터'), 10),
  ('gallery', '사역갤러리', 'gallery', JSON_ARRAY('사랑나눔', '다음세대', '주민사랑', '교육/양육', '문화/양육', '선교', '찬양'), 20);

-- 2-4. 미디어 카테고리에 종류(영상/이미지) 구분 추가
--      영상 화면·이미지 화면에서 각자 해당 분류만 보이게 합니다. 지금 있는 분류(설교·절기)는 모두 영상입니다.
--      부서·행복한대학 사진 분류(dept-*, happy-university)는 서버가 시작할 때 만듭니다.
ALTER TABLE media_categories ADD COLUMN mediaType enum('video','image') NULL AFTER sortOrder;
UPDATE media_categories SET mediaType = 'video' WHERE parentId IS NOT NULL AND mediaType IS NULL;

-- ③ 검증
SELECT `key`, name, kind, isSystem, status FROM form_types ORDER BY displayOrder;
SHOW COLUMNS FROM popups LIKE 'formType';
SELECT `key`, name, type, categories FROM boards ORDER BY displayOrder;
SELECT COUNT(*) AS posts FROM posts;
SELECT slug, name, mediaType FROM media_categories ORDER BY sortOrder;

-- ---------------------------------------------------------------------
-- 되돌리기 (예전 서버 코드로 돌아갈 때)
-- DROP TABLE post_media; DROP TABLE posts; DROP TABLE boards;
-- ALTER TABLE popups DROP COLUMN formType;
-- DROP TABLE form_types;
-- ALTER TABLE media_categories DROP COLUMN mediaType;

-- =====================================================================
-- 어드민 1단계 정리: 미디어 카테고리 분리 + 예전 영상·이미지 테이블 보관
-- 근거: 2차 결정 Q1·Q2·Q10, 3차 결정 5-3 (z_docs/admin-plan-2026-11.md)
--
-- 실행 순서: ① 백업 → ② 확인 SELECT → ③ 변경 → ④ 검증 SELECT
-- 이 SQL을 실행한 뒤에 새 서버 코드를 배포하세요.
-- (새 코드는 media_categories 테이블을 읽습니다. 예전 코드는 content_categories를 읽습니다.)
-- 되돌리기는 맨 아래에 있습니다.
-- =====================================================================

-- ① 백업 (서버 셸에서)
-- mysqldump <DB이름> content_categories media videos images video_categories > backup_admin_phase1.sql

-- ② 확인: 예전 테이블이 모두 media로 이관되었는지
--    아래 두 쿼리 결과가 모두 0건이어야 ③을 진행합니다.
SELECT 'video 미이관' AS chk, v.id FROM videos v
  LEFT JOIN media m ON m.legacySource = 'videos' AND m.legacyId = v.id WHERE m.id IS NULL;
SELECT 'image 미이관' AS chk, i.id FROM images i
  LEFT JOIN media m ON m.legacySource = 'images' AND m.legacyId = i.id WHERE m.id IS NULL;
--    영상 카테고리가 모두 미디어 카테고리에 있는지 (0건이어야 함)
SELECT 'category 미이관' AS chk, vc.id, vc.slug FROM video_categories vc
  WHERE vc.slug COLLATE utf8mb4_unicode_ci NOT IN (
    SELECT c.slug FROM content_categories c
    WHERE c.parentId = (SELECT r.id FROM (SELECT id FROM content_categories WHERE parentId IS NULL AND slug = 'media') r)
  );
--    옮겨질 미디어 카테고리 (루트 'media' + 그 아래)
SELECT id, parentId, name, slug, sortOrder FROM content_categories
  WHERE (parentId IS NULL AND slug = 'media')
     OR parentId = (SELECT r.id FROM (SELECT id FROM content_categories WHERE parentId IS NULL AND slug = 'media') r);

-- ③ 변경
SET @media_root := (SELECT id FROM content_categories WHERE parentId IS NULL AND slug = 'media');

-- 3-1. media_categories 생성 (content_categories와 같은 구조) 후 같은 id로 복사
CREATE TABLE media_categories LIKE content_categories;
INSERT INTO media_categories
  SELECT * FROM content_categories WHERE id = @media_root OR parentId = @media_root;

-- 3-2. media.categoryId 외래키를 media_categories로 변경 (외래키 이름은 DB마다 달라서 조회해서 사용)
SET @fk := (SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'media'
              AND COLUMN_NAME = 'categoryId' AND REFERENCED_TABLE_NAME = 'content_categories' LIMIT 1);
SET @sql := IF(@fk IS NULL, 'SELECT 1', CONCAT('ALTER TABLE media DROP FOREIGN KEY `', @fk, '`'));
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
ALTER TABLE media ADD CONSTRAINT FK_media_media_category
  FOREIGN KEY (categoryId) REFERENCES media_categories (id) ON DELETE SET NULL;

-- 3-3. content_categories에서 미디어 카테고리 제거 → 메뉴 전용
DELETE FROM content_categories WHERE parentId = @media_root;
DELETE FROM content_categories WHERE id = @media_root;

-- 3-4. 예전 테이블은 지우지 않고 이름만 바꿔 보관 (운영 확인 후 DROP)
RENAME TABLE videos TO _legacy_videos,
             images TO _legacy_images,
             video_categories TO _legacy_video_categories;

-- ④ 검증
SELECT id, parentId, name, slug, sortOrder FROM media_categories ORDER BY parentId, sortOrder;
SELECT COUNT(*) AS content_categories_media_left FROM content_categories WHERE slug = 'media' AND parentId IS NULL;  -- 0
SELECT m.categoryId, mc.slug, COUNT(*) FROM media m LEFT JOIN media_categories mc ON mc.id = m.categoryId GROUP BY m.categoryId, mc.slug;
SHOW TABLES LIKE '\_legacy\_%';

-- ---------------------------------------------------------------------
-- 운영 확인 후 (1~2주 뒤) 예전 테이블 완전 삭제
-- DROP TABLE _legacy_videos, _legacy_images, _legacy_video_categories;

-- ---------------------------------------------------------------------
-- 되돌리기 (예전 서버 코드로 돌아갈 때)
-- RENAME TABLE _legacy_videos TO videos, _legacy_images TO images, _legacy_video_categories TO video_categories;
-- INSERT INTO content_categories SELECT * FROM media_categories;
-- ALTER TABLE media DROP FOREIGN KEY FK_media_media_category;
-- ALTER TABLE media ADD CONSTRAINT FK_media_content_category
--   FOREIGN KEY (categoryId) REFERENCES content_categories (id) ON DELETE SET NULL;
-- DROP TABLE media_categories;

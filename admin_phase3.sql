-- =====================================================================
-- 어드민 3단계: 교회 관리자 권한(소유자 1명 + 편집자)과 첫 소유자 지정
-- 근거: 2차 결정 Q8, 3차 결정 5-5 (z_docs/admin-plan-2026-11.md)
--
-- 실행 순서: ① 백업(파일 크기 확인) → ② 변경 → ③ 첫 소유자 지정 → ④ 검증
-- 2단계 admin_phase2.sql 다음에 실행하고, 그 뒤에 새 서버 코드를 배포하세요.
-- =====================================================================

-- ① 백업 (서버 셸에서) — 파일이 비어 있지 않은지 꼭 확인
-- mysqldump <DB이름> church_admins invitations users > backup_admin_phase3.sql
-- ls -la backup_admin_phase3.sql

-- ② 변경: 교회 관리자에 권한 칸 추가 (기존 관리자는 모두 편집자로 시작)
ALTER TABLE church_admins ADD COLUMN role enum('owner','editor') NOT NULL DEFAULT 'editor' AFTER userId;

-- ③ 첫 소유자 지정 (교회당 1명) — <소유자 이메일>을 실제 Google 계정 이메일로 바꿔서 실행
--    그 계정으로 한 번 이상 로그인한 뒤에 실행해야 users에 있습니다.
SET @owner_email := '<소유자 이메일>';
SET @church_id := 1;
SET @owner_id := (SELECT id FROM users WHERE LOWER(email) = LOWER(@owner_email) LIMIT 1);
SELECT @owner_id AS owner_user_id;  -- NULL이면 이메일 확인 또는 먼저 로그인
INSERT INTO church_admins (churchId, userId, role)
  SELECT @church_id, @owner_id, 'owner' FROM DUAL
  WHERE @owner_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM church_admins WHERE churchId = @church_id AND userId = @owner_id);
UPDATE church_admins SET role = 'editor' WHERE churchId = @church_id AND role = 'owner' AND userId <> @owner_id AND @owner_id IS NOT NULL;
UPDATE church_admins SET role = 'owner' WHERE churchId = @church_id AND userId = @owner_id;
UPDATE users SET role = 'church_admin' WHERE id = @owner_id AND role = 'user';

-- ④ 검증
SELECT ca.id, ca.churchId, u.email, ca.role, u.role AS userRole
  FROM church_admins ca JOIN users u ON u.id = ca.userId ORDER BY ca.churchId, ca.role = 'owner' DESC;

-- ---------------------------------------------------------------------
-- 되돌리기
-- ALTER TABLE church_admins DROP COLUMN role;

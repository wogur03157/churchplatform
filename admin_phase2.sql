-- =====================================================================
-- 어드민 2단계: 폼 종류·팝업 폼 연결·게시판
-- 근거: 2차 결정 Q5·Q6·Q11, 3차 결정 5-2·5-7 (z_docs/admin-plan-2026-11.md)
--
-- 실행 순서: ① 백업(파일 크기 확인) → ② 변경 → ③ 검증
-- 1단계 admin_phase1_media.sql을 먼저 실행한 뒤에 실행하세요.
-- 이 SQL을 실행한 뒤에 새 서버 코드를 배포하세요.
-- =====================================================================

-- ① 백업 (서버 셸에서) — 파일이 비어 있지 않은지 꼭 확인
-- mysqldump <DB이름> form_fields form_submissions popups > backup_admin_phase2.sql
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

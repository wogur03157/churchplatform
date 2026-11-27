-- 새가족 문의신청 폼 항목 수정 (1차 피드백 1)
-- 방문목적 → 문의목적, 선택지 '친구 소개' → '교회 등록'
-- 운영 DB에도 같은 내용을 적용하거나, 어드민 > 폼 설정에서 직접 바꿔도 됩니다.

UPDATE form_fields
SET label = '문의목적',
    options = '["예배 참석", "상담 요청", "교회 등록"]'
WHERE formType = 'new-member' AND label = '방문목적';

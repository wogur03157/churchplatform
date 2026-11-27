-- 새가족 문의신청 폼 항목 수정 (1차 피드백 1)
-- 방문목적 → 문의목적, 선택지 '친구 소개' → '교회 등록'
-- 서버 DB에서 순서대로 실행하세요. 어드민 > 폼 설정에서 직접 바꿔도 결과는 같습니다.

-- 1) 수정 전 확인: 방문목적 행이 1건 나와야 합니다.
SELECT id, label, options FROM form_fields WHERE formType = 'new-member';

-- 2) 수정
UPDATE form_fields
SET label = '문의목적',
    options = '["예배 참석", "상담 요청", "교회 등록"]'
WHERE formType = 'new-member' AND label = '방문목적';

-- 3) 수정 후 확인: label이 문의목적, options에 교회 등록이 보이면 완료입니다.
SELECT id, label, options FROM form_fields WHERE formType = 'new-member';

-- 되돌리기가 필요할 때:
-- UPDATE form_fields
-- SET label = '방문목적',
--     options = '["예배 참석", "상담 요청", "친구 소개"]'
-- WHERE formType = 'new-member' AND label = '문의목적';

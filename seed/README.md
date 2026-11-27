# seed — 초기 데이터 원본

처음 세팅할 때 스크립트가 한 번 읽어 가는 원본입니다. 홈페이지가 돌아가는 동안에는 읽지 않고, 웹에도 공개되지 않습니다.

| 폴더 | 등록 스크립트 | 등록 위치 |
|---|---|---|
| `photos/departments/<부서>/` | `node scripts/seed-category-photos.mjs` | 어드민 "이미지"의 부서 사진 분류 (`dept-*`) |
| `photos/neighbor/happy-university/` | 〃 | 행복한대학 사진 분류 (`happy-university`) |

이미지 위치 원칙
- `client/public/` — 디자인 이미지만 (배너, 아이콘, 페이지 상단 이미지)
- `uploads/` (나중에 Oracle Object Storage) — 어드민이 관리하는 사진 파일
- DB `media` — 사진 목록 정보 (파일 주소, 분류, 순서, 공개 여부)
- `seed/` — 초기 데이터 원본

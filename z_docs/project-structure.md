# 프로젝트 전체 구조

> `[현행]` 마지막 갱신: 2026-12-01. 처음 보는 사람은 이 문서 → `admin-plan-2026-11.md`(진행 상황·결정) 순서로 읽으면 됩니다.

## 문서 상태 표기

z_docs의 문서는 맨 위에 아래 태그 중 하나를 붙입니다. 문서 안에서 지금과 다른 줄은 ~~취소선~~으로 남기고 옆에 지금 기준을 적습니다.

| 태그 | 뜻 |
|---|---|
| `[현행]` | 지금 기준으로 맞는 문서. 작업할 때 이 문서를 따릅니다 |
| `[기록]` | 끝난 작업의 기록. 그때 기준이라 지금 코드와 다를 수 있습니다(다른 곳은 취소선) |
| `[보관]` | 기능·코드는 남아 있지만 지금 쓰지 않음(어드민 메뉴 숨김). 다시 켤 때 참고 |
| `[DEPRECATED]` | 더 이상 쓰지 않음. 다른 문서·방식으로 대체됨 |

## 문서 목록 (z_docs)

| 문서 | 상태 | 내용 |
|---|---|---|
| `project-structure.md` | `[현행]` | 이 파일. 구조·URL·문서 목록 |
| `admin-plan-2026-11.md` | `[현행]` | 어드민 정리·확장 계획, 진행 상황(3장), 결정(4~6장), 운영 체크리스트(7장), **메뉴·페이지 확장 로드맵(8장: 방향·단계·작업 순서)** |
| `feedback-checklist-2026-11.md` | `[현행]` | 홈페이지 피드백 1~4차 체크리스트 |
| `deploy-2026-11-28.md` | `[현행]` | 운영 배포 절차 (로컬 DB 덤프 방식, 1회용) |
| `mysql-setup-guide.md` | `[현행]` | 로컬 MySQL 설치. 스키마는 덤프로 받습니다(문서 안 안내 참고) |
| `super-admin.md` | `[보관]` | 멀티 교회 구조(신청·승인·기능 플래그). 코드는 있으나 슈퍼어드민 화면은 보관 |
| `admin-permissions.md` | `[보관]` | 관리자별 메뉴 권한. 지금은 소유자/편집자 2단계만 사용 |
| `popup.md` | `[보관]` | 팝업. "연결할 폼" 기능을 더한 뒤 메뉴 보관 |
| `hero-slides.md` | `[보관]` | 홈 배너 슬라이드. 공개 홈은 사용 중(1장만), 관리 화면은 보관 |
| `user-flows.md` | `[기록]` | 2026-03 기준 사용자 흐름. 초대는 지금 교회 어드민 "관리자" 메뉴에서 |
| `modularity-refactor.md` | `[기록]` | 2026-03 공통화 리팩터링(useCRUD, video-utils 등) |
| `status-enum-refactor.md` | `[기록]` | 2026-03 boolean → status 전환 |
| `menu-reorg-impl.md` | `[기록]` | 2026-03 메뉴 재편(Mock 서버 시절). 지금 메뉴 기준은 admin-plan 8장 |
| ~~`db-schema.sql`, `seed.sql`, `reset.sql`~~ | 삭제 (2026-12-02) | 2026-03 스키마·시드. 지금 테이블과 달라 삭제. 필요하면 git 이력에서 확인 |

로컬 전용 `docs/`(git 제외)에도 배포·DB 전환 메모가 있습니다. 같은 태그를 붙여 두었습니다.

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | React + Vite + TypeScript, Tailwind CSS v4, framer-motion |
| 백엔드 | NestJS + TypeORM (`synchronize: false`, 구조 변경은 SQL로) |
| DB | MySQL (`churchPlatform`) |
| 스토리지 | 서버 `uploads/` 폴더 (Oracle Object Storage 연결 예정, `storage.service.ts`는 S3 호환) |
| 상태관리 | TanStack Query |
| UI 컴포넌트 | shadcn/ui |
| 라우팅 | wouter |
| 인증 | JWT + 쿠키 (Google OAuth) |
| 패키지 매니저 | pnpm |

---

## 디렉토리 구조 (주요 파일만)

```
admin-dashboard/
├── client/src/
│   ├── App.tsx                      # 라우팅
│   ├── content/                     # 공개 페이지 문구·데이터 (types.ts = 형식, 나중에 DB JSON으로)
│   │   ├── types.ts, subpages.ts    # 페이지 데이터 형식, 하위 항목 slug
│   │   ├── church-about.ts, worship.ts, directions.ts, departments.ts,
│   │   ├── gods-love.ts, neighbor-love.ts, new-member.ts, small-church.ts,
│   │   └── news.ts, floating.ts, reading-guide.ts
│   ├── lib/
│   │   ├── churchInfo.ts            # 교회 정보(site_config) 읽기 + 기본값, 예배시간 형식
│   │   ├── categoryPhotos.ts        # 사진 슬라이드 (media 분류별)
│   │   ├── posts.ts                 # 교회소식·사역갤러리 게시판
│   │   └── api.ts, formTypes.ts, imageUpload.ts, video-utils.ts
│   ├── components/
│   │   ├── PublicHeader.tsx         # 공개 메뉴 (SITEMAP 상수)
│   │   ├── ChurchNavigation.tsx     # 교회소개 탭
│   │   ├── HomeSections.tsx         # 홈 섹션
│   │   ├── forms/                   # 공통 폼 모달 (BrandFormModal, FormModal, FormCard)
│   │   ├── blocks/PostBlocks.tsx    # 사역갤러리 블록 렌더러
│   │   └── DashboardLayout.tsx      # 어드민 사이드바 (archived = 보관 메뉴)
│   └── pages/
│       ├── PublicView.tsx           # 홈
│       ├── public/                  # 공개 서브페이지
│       ├── admin/                   # 교회 어드민
│       └── super-admin/             # [보관] 슈퍼어드민
├── server/modules/                  # NestJS 모듈 (아래 표)
├── scripts/seed-category-photos.mjs # 부서·행복한대학 사진을 media로 등록
├── seed/photos/                     # 사진 원본 (웹 비공개, 등록 스크립트만 읽음)
├── uploads/                         # 어드민 업로드 파일 (seed 복사본은 git 제외)
├── admin_phase1_media.sql …         # 운영 DB 구조 변경 SQL (2026-11)
└── z_docs/                          # 문서 (위 목록)
```

### 서버 모듈

| 모듈 | 상태 | 역할 |
|---|---|---|
| `auth`, `oauth`, `users` | 사용 | Google 로그인, JWT, 가드 |
| `churches`, `invitations` | 사용 | 교회 관리자(소유자/편집자), 초대 링크 |
| `media`, `video-categories`, `videos`, `images` | 사용 | 영상·사진(`media`)과 분류(`media_categories`). `/videos`·`/images`는 media를 읽는 창구 |
| `boards` | 사용 | 교회소식·사역갤러리 (`boards`/`posts`/`post_media`) |
| `form-fields`, `form-submissions` | 사용 | 폼 종류(`form_types`)·항목·신청 내역 |
| `site-config` | 사용 | 교회 정보(이름·연락처·주소·예배시간·SNS) |
| `hero-slides`, `public-home`, `home-*` | 사용 | 홈 배너·홈 데이터 |
| `storage`, `health` | 사용 | 업로드, 상태 확인 |
| `popups` | 보관 | 팝업 (+ 연결할 폼) |
| `content-pages`, `page-groups` | 보관 | 예전 메뉴·페이지 CMS. admin-plan 8장에서 재설계 |
| `announcements`, `floating-messages`, `layout-settings` | 보관 | 예전 디자인 기능 |
| `ai-assistant`, `notifications` | 보관 | 지금 화면에서 안 씀 |
| `mock` | `[DEPRECATED]` | DB 없이 실행(`pnpm dev:no-db`). 게시판·미디어·폼 종류 등 2026-11 기능은 지원하지 않음 |

---

## URL 구조

### 공개
| URL | 화면 |
|-----|------|
| `/` | 홈 |
| `/church/about`, `/church/worship`, `/church/directions` | 교회소개 / 예배안내 / 오시는길 |
| `/sermons/sunday`, `/sermons/midweek`, `/sermons/special` | 설교 |
| `/community/departments#slug`, `/community/small-church`, `/community/new-member` | 다음세대 / 작은교회 / 새가족 |
| `/ministry/god-love#slug`, `/ministry/neighbor-love#slug` | 하나님사랑 / 이웃사랑 |
| `/news/announcements`, `/news/ministry-board` | 교회소식 / 사역갤러리 |
| `/news/announcements/:id/images` | 교회소식 이미지 (직접 링크용) |
| `/jesus` | 예수님은 누구시죠? |
| ~~`/church/:slug1`, `/community/:slug1`, `/ministry/:slug1`, `/canaan/:slug1`~~ | 예전 동적 페이지. 보관 처리 예정 (admin-plan 8장 0-1) |
| ~~`/:churchSlug`, `/apply`~~ | 멀티 교회용. `[보관]` |

### 어드민 (사이드바에 보이는 것)
| URL | 메뉴 |
|-----|------|
| `/admin` | 대시보드 |
| `/admin/boards/notice`, `/admin/boards/gallery` | 교회소식 / 사역갤러리 |
| `/admin/images`, `/admin/videos`, `/admin/video-categories` | 이미지 / 영상 / 미디어 카테고리 |
| `/admin/form-config`, `/admin/form-submissions` | 폼 설정 / 신청 내역 |
| `/admin/managers` | 관리자 (초대·소유자) |
| `/admin/site-settings` | 교회 정보 수정 |

보관 메뉴(주소로는 열림): 공지사항, 플로팅 메시지, 팝업, 레이아웃 설정, 그룹 관리, 페이지 카테고리, 페이지 내용, 홈 섹션 관리. 이유는 `DashboardLayout.tsx`의 `archived` 값에 있습니다.

---

## 역할 체계

```
users.role
  super_admin  → 모든 교회. 슈퍼어드민 화면은 보관
  church_admin → church_admins에 등록된 교회의 어드민
  user         → 일반 (초대 수락 전)

church_admins.role
  owner  → 초대·내보내기·소유자 넘기기 (교회당 1명)
  editor → 내용 수정
```

메뉴별 세부 권한(`admin-permissions.md`)은 나중에 합니다 (admin-plan 3차 결정 5-5).

## 인증 흐름

1. `/admin/login` → Google OAuth
2. `/api/oauth/callback` → JWT를 HttpOnly 쿠키로
3. 초대 링크(`/admin/invite?token=…`)는 로그인 후 그 페이지로 돌아오고, **초대한 이메일과 같은 Google 계정**만 수락됩니다.
4. 개발 모드 전용: `/api/auth/dev-login`(슈퍼어드민), `/api/auth/dev-user-login`(일반 사용자)

---

## 개발 실행

```bash
pnpm dev        # 로컬 MySQL 사용 (.env의 DATABASE_URL), http://localhost:4000
```

- 로컬 DB는 운영 덤프나 `backups/`의 덤프로 맞춥니다. `z_docs/db-schema.sql`은 2026-12-02에 삭제했습니다.
- ~~`pnpm dev:no-db`(Mock 모드)~~ — 2026-11 기능을 지원하지 않습니다.

## 환경 변수

| 변수 | 설명 |
|------|------|
| `DATABASE_URL` | MySQL 접속 URL |
| `JWT_SECRET` | JWT 서명 키 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `OAUTH_CALLBACK_URL` | OAuth 콜백 (운영은 https로 직접 지정) |
| `OWNER_OPEN_ID` | 이 Google ID로 로그인하면 super_admin |
| `PUBLIC_READONLY` | `true`면 어드민·쓰기 API 차단 (신청 제출만 허용). 2026-11-28 배포부터 해제 |
| `YOUTUBE_API_KEY` | 설교 영상 정보 자동 불러오기 (선택) |
| `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` | 외부 스토리지 proxy. 없으면 `uploads/`에 저장 |
| `SKIP_DB` | `[DEPRECATED]` `true`면 Mock 모드 |

---

## 배포

- 절차: `z_docs/deploy-2026-11-28.md` (서버 처음 세팅은 로컬 문서 `docs/oracle-deploy.md`)
- 업데이트: `git pull` → `pnpm install --frozen-lockfile` → `pnpm build` → `pm2 restart church --update-env`

### nginx 필수 설정

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:4000;   # localhost 아닌 127.0.0.1 (IPv6 방지)
    proxy_http_version 1.1;
    proxy_set_header Host $host;
}
location /uploads/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
}
location / {
    root /path/to/dist/public;
    try_files $uri $uri/ /index.html;
}
```

# JAMEDOL PLAYLOG

두 사람이 함께 쌓아가는 비공개 게임 라이브러리입니다. React, TypeScript, Vite와 Supabase Auth, PostgreSQL, Storage를 사용합니다.

## 현재 기능

- 월별 플레이리스트: 선택한 달을 자동 생성하고 게임 후보를 추가합니다. 지난 달도 보관됩니다.
- 게임 라이브러리: 제목 검색, 상태 필터, 추천자 필터, 상태/정보 수정, 삭제
- 게임 등록: 대표 이미지 업로드, 장르, 플랫폼, 설명, 추천 이유, 추천자, 상태
- 게임 상세: 게임별 댓글, 한 단계 답글, 별점, 한 줄 평, 상세 리뷰
- 내 기록: 멤버별 추천 수, 기존 리뷰 및 개인 리뷰
- 기존 다섯 게임, 리뷰, 플레이 시간, 순간 기록을 migration에서 보존합니다.
- 2026년 12월 추천 목록에 요청된 여섯 게임이 초기 후보로 등록됩니다.

## 데이터베이스 연결

앱 데이터는 로그인한 두 멤버만 읽고 쓸 수 있도록 Supabase RLS로 보호합니다. `supabase/migrations/202612170001_playlog.sql`을 먼저 실행합니다.

1. Supabase 프로젝트를 만들고 SQL Editor에서 migration 파일 전체를 실행합니다.
2. SQL Editor에서 `family_members` 테이블에 두 이메일을 등록합니다. `SUJIN`과 `SISTER` 키를 한 번씩 사용하고, 두 번째 이메일을 받으면 두 번째 행을 추가합니다.
3. Supabase Authentication의 Users 화면에서 두 이메일을 초대합니다. 앱은 초대된 사용자만 매직 링크 로그인을 허용합니다.
4. Authentication → URL Configuration에서 Site URL을 `https://jamedol-playlog.vercel.app`으로, Redirect URLs에 운영 URL과 로컬 `http://localhost:5173`을 등록합니다.
5. 프로젝트의 Project URL과 publishable key를 Vercel 프로젝트의 환경 변수에 추가합니다.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
6. Vercel에서 새 배포를 실행합니다. 로컬 개발은 `.env.example`을 참고해 `.env.local`을 만들고 `npm run dev`를 실행합니다.

브라우저에는 publishable key만 넣습니다. `service_role` 비밀 키를 Vite 환경 변수나 GitHub에 올리지 마세요. Auth 초대와 migration 적용 전에는 앱이 설정 안내 화면을 보여줍니다.

## 개발 및 배포 확인

```sh
npm install
npm run dev
npm run build
```

`vercel.json`은 게임 상세 URL을 새로고침해도 Vite 앱으로 연결합니다.

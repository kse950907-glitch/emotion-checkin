# CLAUDE.md — 감정 체크인 (특수교육 학급용)

@AGENTS.md

## 프로젝트 개요
학생이 등교 후 표정 아이콘 5개 중 하나를 눌러 오늘의 기분을 남기고(하루 1회),
교사는 교사 코드로 들어가 학생별 주간 기록을 확인·수정·삭제하는 웹앱입니다.
Next.js + Supabase, Vercel 배포.

## 기술 스택
- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Supabase (Postgres, RLS) — `@supabase/supabase-js`
- Vercel 배포 (GitHub 연동, main push 시 자동 배포)

## 폴더 구조
```
app/page.tsx                    학생 체크인 화면
app/teacher/page.tsx            교사 주간 기록 화면
app/api/checkins/route.ts       POST 체크인 저장, GET 주간 조회(교사)
app/api/checkins/[id]/route.ts  PATCH 수정, DELETE 삭제(교사)
components/                     CheckinForm, TeacherBoard (화면 전용)
lib/                            supabase(서버 전용), validate, moods, teacherAuth
supabase/schema.sql             테이블 + RLS
```

## 명령어
- `npm run dev`   개발 서버 (http://localhost:3000)
- `npm run build` 프로덕션 빌드 (배포 전 반드시 통과)
- `npm run lint`  린트

## 환경변수
`.env.local` (커밋 금지), Vercel 프로젝트 설정에도 동일하게 등록
```
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
TEACHER_PASSCODE=
```
- `SUPABASE_SERVICE_ROLE_KEY`에 `NEXT_PUBLIC_` 접두사를 절대 붙이지 않는다.
- `lib/supabase.ts`는 API Route에서만 import한다. `components/`에서 import 금지.

## 작업 규칙
1. 새 작업은 Plan 모드로 계획을 먼저 제시하고 승인 후 구현한다.
2. 한 번에 한 기능만 변경한다 (작게 만들고 → 확인 → 다음).
3. 에러가 나면 로그를 읽고 원인 분석 → 수정 → 재실행. 3회 실패 시 사용자에게 보고.
4. 요구하지 않은 기능·라이브러리를 추가하지 않는다.
5. DB 스키마 변경은 `supabase/schema.sql`에 반영하고 변경 이유를 설명한다.
6. 입력은 서버(`lib/validate.ts`)와 DB check 제약 양쪽에서 검증한다 (별칭 ≤20, 메모 ≤100, mood 1~5).
7. 커밋·푸시·배포는 사용자가 요청할 때만 한다.

## 특수교육 현장 규칙
- 학생 실명·전화번호 등 개인정보를 저장하지 않는다. 별칭만 쓴다 (테스트 데이터도 동일).
- 버튼은 크게(터치 영역 넉넉히), 표정 그림 + 글자를 함께 보여 준다.
- 키보드만으로 조작 가능해야 하고, 결과 메시지는 `role="status"`로 읽어 준다.
- 안내 문구는 전부 존댓말로 쓴다 (상태 안내는 "-습니다", 입력 요청은 "-하세요". 해요체·반말 섞지 않음).
  단, 감정 이름(기쁨, 슬픔 등)은 명사로 쓴다.

## 완료 기준
- [ ] `npm run build` 성공, `npm run lint` 오류 없음
- [ ] 체크인 → 교사 화면 주간 표에 반영
- [ ] 같은 날 두 번 체크인 시 안내 메시지
- [ ] 빈 값/길이 초과 시 오류 메시지
- [ ] 모바일 폭(375px)에서 레이아웃 정상
- [ ] 비밀키가 저장소에 없음

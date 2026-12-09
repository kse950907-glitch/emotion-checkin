# 🌈 감정 체크인 (특수교육 학급용)

학생이 등교 후 표정 아이콘 5개(기쁨, 편안함, 보통, 슬픔, 화남) 중 하나를 눌러 오늘의 기분을 남기고,
교사는 교사 코드로 들어가 학생별 **주간 감정 기록**을 확인·수정·삭제하는 웹앱입니다.

- **배포 주소:** `【배포 후 기입】 https://emotion-checkin-iota.vercel.app/`
- **교과:** 교육대학원 AI융합 · 바이브 코딩 기말 프로젝트 (김성은, D382507)

## 왜 만들었나
특수교육 대상 학생, 특히 자기 감정을 말로 표현하기 어려운 학생은 아침 기분이 하루 행동에 큰 영향을 줍니다.
그림 카드로 기분을 고르는 체크인을 매일 기록하면 교사가 학생의 정서 변화를 주 단위로 파악하고
수업 전 미리 지원할 수 있습니다. 수업에서 만든 TIL Board(입력 → 저장 → 목록) 구조를 그대로 활용했습니다.

## 주요 기능
| 화면 | 주소 | 하는 일 |
|---|---|---|
| 학생 체크인 | `/` | 별칭 입력 → 표정 5개 중 선택 → (선택) 한마디 → 저장. 하루 1회 |
| 교사 주간 기록 | `/teacher` | 교사 코드 입력 → 학생 × 요일 표로 한 주 기록 확인, 지난주/다음주 이동, 기분 수정, 기록 삭제 |

## API
| 메서드 | 경로 | 하는 일 | 권한 |
|---|---|---|---|
| POST | `/api/checkins` | 오늘 체크인 저장 (같은 날 중복 시 409) | 누구나 |
| GET | `/api/checkins?week=YYYY-MM-DD` | 그 주(월~일) 기록 조회 | 교사 코드 |
| PATCH | `/api/checkins/:id` | 기분·메모 수정 | 교사 코드 |
| DELETE | `/api/checkins/:id` | 기록 삭제 | 교사 코드 |

입력 검증은 `lib/validate.ts`(서버)와 `supabase/schema.sql`의 check 제약(DB) 두 곳에서 합니다.

## 데이터베이스 (Supabase)
`checkins` 테이블: `id`(uuid), `student_alias`(1~20자), `mood`(1~5), `note`(≤100자), `check_date`(date, 한국 날짜), `created_at`
- `unique(student_alias, check_date)` 로 하루 1회만 저장
- RLS를 켜고 anon 정책을 두지 않아 브라우저에서 DB에 직접 접근할 수 없습니다. 서버 API만 service_role 키로 접근합니다.

## 실행 방법
```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                  # http://localhost:3000
```
1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`을 실행합니다.
2. Project Settings → API에서 Project URL과 `service_role` 키를 복사해 `.env.local`에 넣습니다.
3. `TEACHER_PASSCODE`에 교사 코드를 정해 넣습니다.

## 환경변수와 보안
| 이름 | 설명 |
|---|---|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용 키. `NEXT_PUBLIC_`을 붙이지 않아 브라우저로 전달되지 않습니다 |
| `TEACHER_PASSCODE` | 교사 화면 코드 |

- `.env*`는 `.gitignore`에 포함되어 커밋되지 않습니다 (`.env.example`만 예외).
- Vercel 배포 시 Project Settings → Environment Variables에 같은 3개를 등록합니다.
- 학생 실명·전화번호는 저장하지 않습니다. 별칭만 쓰고, 숫자 7자리 이상은 서버에서 거부합니다.

## 폴더 구조
```
app/page.tsx                    학생 체크인 화면
app/teacher/page.tsx            교사 주간 기록 화면
app/api/checkins/route.ts       POST, GET
app/api/checkins/[id]/route.ts  PATCH, DELETE
components/                     CheckinForm, TeacherBoard
lib/                            supabase(서버 전용), validate, moods, teacherAuth
supabase/schema.sql             테이블 + RLS
CLAUDE.md                       Claude Code 프로젝트 안내서
.claude/skills/check/SKILL.md   /check 점검 스킬
.claude/agents/                 security-reviewer, a11y-reviewer 서브에이전트
```

---

# AI 활용 기록

> ✏️ 아래 내용은 실제 작업 과정을 바탕으로 정리했습니다. 제출 전에 본인이 직접 겪은 내용으로 다듬으세요.

## 선택한 AI 기능
| 기능 | 파일 | 선택한 이유와 도움이 된 점 |
|---|---|---|
| CLAUDE.md | `CLAUDE.md` | 세션을 새로 열면 Claude가 이전 내용을 기억하지 못합니다. 기술 스택, 폴더 구조, "service_role 키에 NEXT_PUBLIC 금지", "학생 실명 저장 금지", "안내 문구는 존댓말" 같은 규칙을 적어 두어 매번 설명하지 않아도 같은 기준으로 작업하게 했습니다. 특히 특수교육 현장 규칙(큰 버튼, 그림+글자, 키보드 조작)을 적어 두니 화면 코드에 바로 반영되었습니다. |
| 스킬 | `.claude/skills/check/SKILL.md` | 기능을 하나 고칠 때마다 "빌드, 키 노출, 입력 검증, 교사 API 보호, 문구"를 반복 점검해야 했습니다. 이 순서를 `/check` 하나로 묶어 매번 같은 항목을 빠짐없이 검사하게 했습니다. 수업에서 만든 /check 스킬을 이 프로젝트에 맞게 고쳤습니다. |
| 서브에이전트 | `.claude/agents/security-reviewer.md`, `a11y-reviewer.md` | 학생 정서 기록은 민감한 정보라 보안 검토가, 사용자가 특수교육 대상 학생이라 접근성 검토가 꼭 필요했습니다. 두 관점을 독립된 에이전트로 나누고 도구를 `Read, Grep, Glob`으로 제한해 파일을 고치지 못하고 보고만 하게 했습니다. |

**쓰지 않은 기능**
- 훅: 혼자 하는 작은 프로젝트라 /check 스킬을 필요할 때 부르는 것으로 충분했습니다.
- 플러그인: 다른 프로젝트에 재사용할 묶음이 아직 필요하지 않았습니다.
- 멀티에이전트: 기능이 화면 2개, API 4개로 작아 여러 에이전트가 협업할 만큼 일을 나눌 필요가 없었습니다.

## 효과가 있었던 사례
- **프롬프트:** "TIL Board 구조를 그대로 써서 감정 체크인 앱을 만들어 줘. 학생은 표정 5개 중 하나를 누르고, 교사는 주간 기록을 본다. 먼저 계획을 보여 줘."
- **결과:** 학생 화면, 교사 화면, API 4개, 테이블 1개로 나눈 계획을 먼저 받고 확인한 뒤 구현했습니다. CLAUDE.md 규칙 덕분에 `lib/supabase.ts`가 서버 전용으로 분리되었고, 같은 날 두 번 체크인하면 "오늘은 이미 체크인했습니다" 안내가 나오도록 DB unique 제약과 409 응답이 함께 만들어졌습니다.

## 기대와 달랐던 사례
- **문제:** 처음 만든 교사 화면에서 `npm run build`가 실패했습니다.
  ```
  Error: Route "/teacher": Next.js encountered the unstable value `new Date()` in a Client Component.
  ```
  오늘 날짜를 화면이 그려지는 시점에 계산해서, 배포 빌드 때 날짜가 고정될 수 있는 문제였습니다.
  린트에서도 `useEffect` 안에서 상태를 바로 바꾼다는 오류(`react-hooks/set-state-in-effect`)가 2개 나왔습니다.
- **수정:** 에러 전문을 그대로 전달해 원인을 분석하게 했고, 날짜 계산과 기록 불러오기를 "기록 보기" 버튼을 누를 때 하도록 바꿨습니다.
  이 과정에서 주(week) 값이 비어 있을 때 `Invalid time value` 오류가 한 번 더 났고, 빈 값을 확인하는 조건을 추가해 빌드와 린트를 모두 통과했습니다.

## AI 결과를 직접 검토하고 고친 사례
- `【직접 기입】` 예: 교사 화면의 안내 문구, 표정 이름(해요체 → 명사), 버튼 크기 등을 직접 확인하고 고친 내용

## 느낀 점과 다음에 달리 할 점
`【직접 기입】` (5줄 내외)
- 2026-12-09: Supabase 연결 후 로컬에서 체크인 저장과 교사 주간 조회 확인
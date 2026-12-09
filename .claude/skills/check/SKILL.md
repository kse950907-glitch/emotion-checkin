---
name: check
description: 코드에 틀린 데가 없는지 정해진 항목대로 검사합니다. 사용자가 /check 라고 입력하거나 "검사해 줘"라고 할 때 사용합니다.
---

# /check — 감정 체크인 점검 절차

파일은 고치지 말고, 아래 순서대로 검사한 뒤 결과를 표로 짧게 보고하세요.
문제가 있으면 "파일:줄 — 문제 — 고치는 방법"을 한 줄씩 적으세요.

1. **빌드·린트**: `npm run lint` 와 `npm run build` 를 실행하고 오류·경고를 정리합니다.
2. **비밀키 노출**: 저장소에 `.env.local`이 커밋되지 않았는지(`git ls-files | grep .env`),
   코드에 Supabase 키 문자열이 직접 들어 있지 않은지,
   `SUPABASE_SERVICE_ROLE_KEY`에 `NEXT_PUBLIC_`이 붙지 않았는지 확인합니다.
3. **서버 전용 코드**: `components/` 안에서 `lib/supabase`를 import하지 않는지 확인합니다.
4. **입력 검증**: API Route가 `lib/validate.ts`를 거쳐 별칭·mood·메모를 검증하는지,
   `supabase/schema.sql`의 check 제약과 길이 제한이 같은지 확인합니다.
5. **교사 API 보호**: GET/PATCH/DELETE 가 모두 `isTeacher()`를 먼저 확인하는지 봅니다.
6. **문구 규칙**: 화면 안내 문구에 해요체·반말이 섞이지 않았는지 확인합니다 (CLAUDE.md 규칙).
7. **개인정보**: 테스트 데이터나 예시에 실명·전화번호가 없는지 확인합니다.

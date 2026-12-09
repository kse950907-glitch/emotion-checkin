// 입력 검증은 서버(API)에서 한 번 더 하고, DB check 제약으로 한 번 더 막는다.
export const ALIAS_MAX = 20;
export const NOTE_MAX = 100;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateAlias(raw: unknown): Result<string> {
  if (typeof raw !== "string") return { ok: false, error: "별칭을 입력하세요." };
  const alias = raw.trim();
  if (alias.length === 0) return { ok: false, error: "별칭을 입력하세요." };
  if (alias.length > ALIAS_MAX)
    return { ok: false, error: `별칭은 ${ALIAS_MAX}자 이하로 입력하세요.` };
  // 전화번호 같은 개인정보가 들어가지 않도록 숫자 7자리 이상 연속은 막는다.
  if (/\d{7,}/.test(alias))
    return { ok: false, error: "별칭에 전화번호 같은 개인정보를 넣지 마세요." };
  return { ok: true, value: alias };
}

export function validateMood(raw: unknown): Result<number> {
  const mood = Number(raw);
  if (!Number.isInteger(mood) || mood < 1 || mood > 5)
    return { ok: false, error: "오늘의 기분을 하나 고르세요." };
  return { ok: true, value: mood };
}

export function validateNote(raw: unknown): Result<string | null> {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false, error: "메모 형식이 올바르지 않습니다." };
  const note = raw.trim();
  if (note.length > NOTE_MAX)
    return { ok: false, error: `메모는 ${NOTE_MAX}자 이하로 입력하세요.` };
  return { ok: true, value: note.length ? note : null };
}

export function validateDate(raw: unknown): Result<string> {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw))
    return { ok: false, error: "날짜 형식은 YYYY-MM-DD 입니다." };
  const d = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return { ok: false, error: "올바른 날짜가 아닙니다." };
  return { ok: true, value: raw };
}

// 학교 기준 날짜(한국 시간)
export function todayKST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 해당 날짜가 속한 주의 월요일
export function mondayOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const day = d.getUTCDay(); // 0=일
  return addDays(date, day === 0 ? -6 : 1 - day);
}

import { timingSafeEqual } from "node:crypto";

// 교사용 API는 요청 헤더의 교사 코드가 환경변수 TEACHER_PASSCODE와 같을 때만 허용한다.
export function isTeacher(request: Request): boolean {
  const expected = process.env.TEACHER_PASSCODE;
  const given = request.headers.get("x-teacher-code");
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function unauthorized() {
  return Response.json({ error: "교사 코드가 올바르지 않습니다." }, { status: 401 });
}

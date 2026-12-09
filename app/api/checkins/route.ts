import { getSupabase } from "@/lib/supabase";
import { isTeacher, unauthorized } from "@/lib/teacherAuth";
import {
  addDays,
  mondayOf,
  todayKST,
  validateAlias,
  validateDate,
  validateMood,
  validateNote,
} from "@/lib/validate";

// POST /api/checkins : 학생이 오늘의 기분을 저장한다 (하루 1회)
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const alias = validateAlias(body.alias);
  if (!alias.ok) return Response.json({ error: alias.error }, { status: 400 });
  const mood = validateMood(body.mood);
  if (!mood.ok) return Response.json({ error: mood.error }, { status: 400 });
  const note = validateNote(body.note);
  if (!note.ok) return Response.json({ error: note.error }, { status: 400 });

  try {
    const { data, error } = await getSupabase()
      .from("checkins")
      .insert({
        student_alias: alias.value,
        mood: mood.value,
        note: note.value,
        check_date: todayKST(),
      })
      .select("id, student_alias, mood, check_date")
      .single();

    if (error) {
      if (error.code === "23505") {
        return Response.json(
          { error: "오늘은 이미 체크인했습니다. 바꾸고 싶으면 선생님께 말씀하세요." },
          { status: 409 },
        );
      }
      console.error("checkins insert error", error);
      return Response.json({ error: "저장하지 못했습니다. 잠시 후 다시 시도하세요." }, { status: 500 });
    }
    return Response.json({ checkin: data }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "서버 설정 오류가 있습니다. 선생님께 알려 주세요." }, { status: 500 });
  }
}

// GET /api/checkins?week=YYYY-MM-DD : 교사가 그 주(월~일)의 기록을 조회한다
export async function GET(request: Request) {
  if (!isTeacher(request)) return unauthorized();

  const url = new URL(request.url);
  const weekParam = url.searchParams.get("week") ?? todayKST();
  const date = validateDate(weekParam);
  if (!date.ok) return Response.json({ error: date.error }, { status: 400 });

  const from = mondayOf(date.value);
  const to = addDays(from, 6);

  try {
    const { data, error } = await getSupabase()
      .from("checkins")
      .select("id, student_alias, mood, note, check_date, created_at")
      .gte("check_date", from)
      .lte("check_date", to)
      .order("student_alias", { ascending: true })
      .order("check_date", { ascending: true });

    if (error) {
      console.error("checkins select error", error);
      return Response.json({ error: "기록을 불러오지 못했습니다." }, { status: 500 });
    }
    return Response.json({ from, to, checkins: data });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "서버 설정 오류가 있습니다." }, { status: 500 });
  }
}

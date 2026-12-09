import { getSupabase } from "@/lib/supabase";
import { isTeacher, unauthorized } from "@/lib/teacherAuth";
import { validateMood, validateNote } from "@/lib/validate";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PATCH /api/checkins/:id : 교사가 잘못 누른 기분이나 메모를 고친다
export async function PATCH(request: Request, ctx: RouteContext<"/api/checkins/[id]">) {
  if (!isTeacher(request)) return unauthorized();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return Response.json({ error: "잘못된 기록 번호입니다." }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const update: { mood?: number; note?: string | null } = {};
  if (body.mood !== undefined) {
    const mood = validateMood(body.mood);
    if (!mood.ok) return Response.json({ error: mood.error }, { status: 400 });
    update.mood = mood.value;
  }
  if (body.note !== undefined) {
    const note = validateNote(body.note);
    if (!note.ok) return Response.json({ error: note.error }, { status: 400 });
    update.note = note.value;
  }
  if (Object.keys(update).length === 0)
    return Response.json({ error: "바꿀 내용이 없습니다." }, { status: 400 });

  const { data, error } = await getSupabase()
    .from("checkins")
    .update(update)
    .eq("id", id)
    .select("id, student_alias, mood, note, check_date")
    .maybeSingle();

  if (error) {
    console.error(error);
    return Response.json({ error: "수정하지 못했습니다." }, { status: 500 });
  }
  if (!data) return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  return Response.json({ checkin: data });
}

// DELETE /api/checkins/:id : 교사가 잘못된 기록을 지운다
export async function DELETE(request: Request, ctx: RouteContext<"/api/checkins/[id]">) {
  if (!isTeacher(request)) return unauthorized();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return Response.json({ error: "잘못된 기록 번호입니다." }, { status: 400 });

  const { error, count } = await getSupabase()
    .from("checkins")
    .delete({ count: "exact" })
    .eq("id", id);

  if (error) {
    console.error(error);
    return Response.json({ error: "삭제하지 못했습니다." }, { status: 500 });
  }
  if (!count) return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  return new Response(null, { status: 204 });
}

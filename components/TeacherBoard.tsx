"use client";

import { useMemo, useState } from "react";
import { MOODS, findMood } from "@/lib/moods";
import { addDays, mondayOf, todayKST } from "@/lib/validate";

type Checkin = {
  id: string;
  student_alias: string;
  mood: number;
  note: string | null;
  check_date: string;
};

const DAY_NAMES = ["월", "화", "수", "목", "금", "토", "일"];

export default function TeacherBoard() {
  // 교사 코드는 메모리에만 보관한다 (새로고침하면 다시 입력).
  const [code, setCode] = useState("");
  const [codeInput, setCodeInput] = useState("");
  // 날짜는 렌더링 중이 아니라 로그인 버튼을 누를 때 정한다 (서버 프리렌더 시점 날짜 고정 방지).
  const [week, setWeek] = useState("");
  const [rows, setRows] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load(teacherCode: string, targetWeek: string) {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/checkins?week=${targetWeek}`, {
        headers: { "x-teacher-code": teacherCode },
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setCode("");
        setRows([]);
        setMessage(json.error ?? "교사 코드가 올바르지 않습니다.");
        return;
      }
      if (!res.ok) return setMessage(json.error ?? "기록을 불러오지 못했습니다.");
      setCode(teacherCode);
      setWeek(targetWeek);
      setRows(json.checkins);
    } catch {
      setMessage("인터넷 연결을 확인하세요.");
    } finally {
      setLoading(false);
    }
  }

  const reload = () => load(code, week);
  const moveWeek = (delta: number) => load(code, addDays(week, delta));

  const days = useMemo(() => (week ? DAY_NAMES.map((_, i) => addDays(week, i)) : []), [week]);
  const students = useMemo(() => [...new Set(rows.map((r) => r.student_alias))], [rows]);
  const cell = (alias: string, date: string) =>
    rows.find((r) => r.student_alias === alias && r.check_date === date);

  async function changeMood(row: Checkin, mood: number) {
    const res = await fetch(`/api/checkins/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-teacher-code": code },
      body: JSON.stringify({ mood }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setMessage(json.error ?? "수정하지 못했습니다.");
    setMessage(`${row.student_alias} 학생의 ${row.check_date} 기록을 수정했습니다.`);
    reload();
  }

  async function remove(row: Checkin) {
    if (!window.confirm(`${row.student_alias} 학생의 ${row.check_date} 기록을 삭제할까요?`)) return;
    const res = await fetch(`/api/checkins/${row.id}`, {
      method: "DELETE",
      headers: { "x-teacher-code": code },
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return setMessage(json.error ?? "삭제하지 못했습니다.");
    }
    setMessage(`${row.student_alias} 학생의 ${row.check_date} 기록을 삭제했습니다.`);
    reload();
  }

  if (!code) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!codeInput) return setMessage("교사 코드를 입력하세요.");
          load(codeInput, mondayOf(todayKST()));
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="code" className="font-semibold">
          교사 코드
        </label>
        <input
          id="code"
          type="password"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          className="rounded-xl border-2 border-gray-300 px-4 py-3"
        />
        <button
          disabled={loading}
          className="rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "확인하는 중입니다..." : "기록 보기"}
        </button>
        <p role="status" className="text-red-700">
          {message}
        </p>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => moveWeek(-7)}
          className="rounded-lg border px-3 py-2 hover:bg-gray-50"
        >
          ◀ 지난주
        </button>
        <h2 className="text-lg font-bold">
          {week} ~ {addDays(week, 6)}
        </h2>
        <button
          onClick={() => moveWeek(7)}
          className="rounded-lg border px-3 py-2 hover:bg-gray-50"
        >
          다음주 ▶
        </button>
      </div>

      <p role="status" aria-live="polite" className="min-h-6 text-sm text-gray-700">
        {loading ? "불러오는 중입니다..." : message}
      </p>

      {students.length === 0 && !loading ? (
        <p className="rounded-xl bg-gray-50 p-6 text-center text-gray-600">이번 주 기록이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-center">
            <caption className="sr-only">학생별 주간 감정 기록</caption>
            <thead>
              <tr className="bg-gray-100">
                <th scope="col" className="p-2 text-left">
                  학생
                </th>
                {days.map((d, i) => (
                  <th key={d} scope="col" className="p-2">
                    {DAY_NAMES[i]}
                    <span className="block text-xs font-normal text-gray-500">{d.slice(5)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s} className="border-t">
                  <th scope="row" className="p-2 text-left font-medium">
                    {s}
                  </th>
                  {days.map((d) => {
                    const r = cell(s, d);
                    const m = r ? findMood(r.mood) : undefined;
                    return (
                      <td key={d} className="p-1 align-top">
                        {r && m ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-3xl" title={r.note ?? m.label}>
                              {m.emoji}
                            </span>
                            <span className="sr-only">{m.label}</span>
                            {r.note && <span className="max-w-24 text-xs text-gray-600">{r.note}</span>}
                            <select
                              aria-label={`${s} ${d} 기분 수정`}
                              value={r.mood}
                              onChange={(e) => changeMood(r, Number(e.target.value))}
                              className="rounded border text-xs"
                            >
                              {MOODS.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.emoji} {o.label}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => remove(r)}
                              className="text-xs text-red-700 underline"
                              aria-label={`${s} ${d} 기록 삭제`}
                            >
                              삭제
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        onClick={() => {
          setCode("");
          setCodeInput("");
          setRows([]);
        }}
        className="self-end text-sm text-gray-600 underline"
      >
        교사 화면 나가기
      </button>
    </div>
  );
}

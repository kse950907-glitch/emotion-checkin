"use client";

import { useState } from "react";
import { MOODS } from "@/lib/moods";
import { ALIAS_MAX, NOTE_MAX } from "@/lib/validate";

type Status = { kind: "idle" } | { kind: "ok"; text: string } | { kind: "error"; text: string };

export default function CheckinForm() {
  const [alias, setAlias] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!alias.trim()) return setStatus({ kind: "error", text: "별칭을 입력하세요." });
    if (mood === null) return setStatus({ kind: "error", text: "오늘의 기분을 하나 고르세요." });

    setSending(true);
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alias, mood, note }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ kind: "error", text: json.error ?? "저장하지 못했습니다." });
        return;
      }
      const picked = MOODS.find((m) => m.value === mood);
      setStatus({ kind: "ok", text: `${picked?.emoji} 오늘의 기분을 저장했습니다. 고맙습니다!` });
      setMood(null);
      setNote("");
    } catch {
      setStatus({ kind: "error", text: "인터넷 연결을 확인하고 다시 시도하세요." });
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="alias" className="text-lg font-semibold">
          내 별칭
        </label>
        <input
          id="alias"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          maxLength={ALIAS_MAX}
          placeholder="예: 하늘반-별"
          autoComplete="off"
          className="rounded-xl border-2 border-gray-300 px-4 py-3 text-lg focus:border-indigo-500 focus:outline-none"
        />
        <p className="text-sm text-gray-600">실명 대신 선생님과 정한 별칭을 쓰세요.</p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-lg font-semibold">오늘 기분은 어떤가요?</legend>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {MOODS.map((m) => {
            const selected = mood === m.value;
            return (
              <button
                key={m.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setMood(m.value)}
                className={`flex flex-col items-center gap-1 rounded-2xl border-4 p-3 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 ${
                  selected ? `${m.color} scale-105` : "border-transparent bg-white hover:bg-gray-50"
                }`}
              >
                <span className="text-5xl" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="text-base font-medium">{m.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="note" className="text-lg font-semibold">
          하고 싶은 말 <span className="text-sm font-normal text-gray-600">(선택)</span>
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={NOTE_MAX}
          rows={2}
          className="rounded-xl border-2 border-gray-300 px-4 py-3 text-lg focus:border-indigo-500 focus:outline-none"
        />
        <p className="self-end text-sm text-gray-600">
          {note.length}/{NOTE_MAX}
        </p>
      </div>

      <button
        type="submit"
        disabled={sending}
        className="rounded-2xl bg-indigo-600 py-4 text-xl font-bold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 disabled:opacity-60"
      >
        {sending ? "저장하는 중입니다..." : "체크인하기"}
      </button>

      <p
        role="status"
        aria-live="polite"
        className={`min-h-7 text-center text-lg ${status.kind === "error" ? "text-red-700" : "text-green-700"}`}
      >
        {status.kind === "idle" ? "" : status.text}
      </p>
    </form>
  );
}

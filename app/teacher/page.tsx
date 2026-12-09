import type { Metadata } from "next";
import Link from "next/link";
import TeacherBoard from "@/components/TeacherBoard";

export const metadata: Metadata = { title: "주간 감정 기록 | 감정 체크인" };

export default function TeacherPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold">📋 주간 감정 기록</h1>
        <p className="mt-1 text-gray-700">학생별로 한 주 동안의 체크인을 확인하고, 잘못 누른 기록은 고치거나 지울 수 있습니다.</p>
      </header>
      <section className="rounded-3xl bg-white p-6 shadow">
        <TeacherBoard />
      </section>
      <Link href="/" className="self-center text-sm text-gray-600 underline">
        학생 체크인 화면으로
      </Link>
    </main>
  );
}

import Link from "next/link";
import CheckinForm from "@/components/CheckinForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold">🌈 오늘의 감정 체크인</h1>
        <p className="mt-2 text-gray-700">등교하면 지금 내 마음에 맞는 표정을 하나 고르세요.</p>
      </header>
      <section className="rounded-3xl bg-white p-6 shadow">
        <CheckinForm />
      </section>
      <Link href="/teacher" className="self-center text-sm text-gray-600 underline">
        선생님 화면
      </Link>
    </main>
  );
}

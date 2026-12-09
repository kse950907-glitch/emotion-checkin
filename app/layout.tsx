import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "감정 체크인",
  description: "학생이 등교 후 오늘의 기분을 고르고, 교사가 주간 기록을 확인하는 웹앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-indigo-50 text-gray-900">{children}</body>
    </html>
  );
}

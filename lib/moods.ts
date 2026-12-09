// 학생이 고르는 감정 5가지. DB에는 value(1~5)만 저장한다.
export const MOODS = [
  { value: 1, emoji: "😄", label: "기쁨", color: "bg-yellow-100 border-yellow-400" },
  { value: 2, emoji: "😌", label: "편안함", color: "bg-green-100 border-green-400" },
  { value: 3, emoji: "😐", label: "보통", color: "bg-gray-100 border-gray-400" },
  { value: 4, emoji: "😢", label: "슬픔", color: "bg-blue-100 border-blue-400" },
  { value: 5, emoji: "😠", label: "화남", color: "bg-red-100 border-red-400" },
] as const;

export type MoodValue = (typeof MOODS)[number]["value"];

export function findMood(value: number) {
  return MOODS.find((m) => m.value === value);
}

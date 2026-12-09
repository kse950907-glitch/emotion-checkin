import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 서버(API Route)에서만 사용하는 클라이언트.
// SUPABASE_SERVICE_ROLE_KEY는 NEXT_PUBLIC_ 접두사가 없으므로 브라우저로 전달되지 않는다.
// 화면 코드(components/)에서 이 파일을 import하지 않는다.
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수가 없습니다.");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

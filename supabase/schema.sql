-- 감정 체크인 테이블
create table if not exists checkins (
  id            uuid primary key default gen_random_uuid(),
  student_alias text not null check (char_length(student_alias) between 1 and 20),
  mood          smallint not null check (mood between 1 and 5),  -- 1 기쁨, 2 편안함, 3 보통, 4 슬픔, 5 화남
  note          text check (note is null or char_length(note) <= 100),
  check_date    date not null default (now() at time zone 'Asia/Seoul')::date,
  created_at    timestamptz not null default now(),
  unique (student_alias, check_date)  -- 학생 1명은 하루에 1번만 체크인
);

create index if not exists checkins_check_date_idx on checkins (check_date);

-- RLS를 켜고 anon/authenticated 정책을 하나도 만들지 않는다.
-- → 브라우저에서 anon key로 직접 읽거나 쓸 수 없고,
--   서버(API Route)가 service_role 키로만 접근한다.
alter table checkins enable row level security;

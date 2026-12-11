create table if not exists public.shared_questions (
  id bigint generated always as identity primary key,
  room_code text not null check (room_code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  question text not null check (char_length(question) between 1 and 500),
  question_type text not null check (question_type in ('사실 질문', '추론 질문', '적용 질문', '심화 질문')),
  created_at timestamptz not null default now()
);

create index if not exists shared_questions_room_created_idx
  on public.shared_questions (room_code, created_at desc);

alter table public.shared_questions enable row level security;

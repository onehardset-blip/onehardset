-- Long-term memory for the AI coach: one short notes blob per user, written only by the coach edge function (service role).
create table if not exists public.coach_memory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notes text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.coach_memory enable row level security;
revoke all on public.coach_memory from anon, authenticated;
grant select, insert, update, delete on public.coach_memory to service_role;

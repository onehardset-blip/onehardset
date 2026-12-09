-- Applied to production (migration "coach_guest_limits"). Per-IP and daily caps for the homepage coach demo.
create table if not exists public.coach_guest (day date not null, k text not null, n integer not null default 0, primary key (day, k));
alter table public.coach_guest enable row level security;
revoke all on public.coach_guest from anon, authenticated;
create or replace function public.coach_guest_hit(ipk text, per integer, glob integer) returns boolean
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'utc')::date; a integer; g integer;
begin
  insert into coach_guest(day,k,n) values (d,'ip:'||ipk,1) on conflict (day,k) do update set n = coach_guest.n + 1 where coach_guest.n < per returning n into a;
  if a is null then return false; end if;
  insert into coach_guest(day,k,n) values (d,'all',1) on conflict (day,k) do update set n = coach_guest.n + 1 where coach_guest.n < glob returning n into g;
  if g is null then return false; end if;
  delete from coach_guest where day < d - 3;
  return true;
end $$;
revoke all on function public.coach_guest_hit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.coach_guest_hit(text,integer,integer) to service_role;

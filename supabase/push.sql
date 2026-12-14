-- Web push: device subscriptions, what was already sent, and server-only keys.
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  tz text not null default 'Asia/Riyadh',
  lang text not null default 'ar',
  train_time text not null default '17:00',
  train_days int[] not null default '{0,1,2,3,4,6}',
  cal_target int not null default 0,
  step_goal int not null default 8000,
  updated_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists push_subs_own on public.push_subs;
create policy push_subs_own on public.push_subs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists push_subs_user on public.push_subs(user_id);

create table if not exists public.push_sent (
  endpoint text not null references public.push_subs(endpoint) on delete cascade,
  day date not null,
  kind text not null,
  primary key (endpoint, day, kind)
);
alter table public.push_sent enable row level security;  -- no policies: server only

create table if not exists public.push_config (
  id int primary key check (id = 1),
  public_key text,
  private_key text,
  cron_secret text not null default gen_random_uuid()::text
);
alter table public.push_config enable row level security;  -- no policies: server only
insert into public.push_config(id) values (1) on conflict do nothing;

-- new tables here get no default grants
revoke all on public.push_subs, public.push_sent, public.push_config from anon, authenticated;
grant select, insert, update, delete on public.push_subs to authenticated;
grant select, insert, update, delete on public.push_subs, public.push_sent, public.push_config to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('push-run', '*/10 * * * *', $$
  select net.http_post(
    url := 'https://wopddmqfzujowzmxgxrx.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select cron_secret from public.push_config where id = 1)),
    body := '{"action":"run"}'::jsonb
  );
$$);

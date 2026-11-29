-- ONEHARDSET platform schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text, name text, phone text,
  role text not null default 'customer' check (role in ('customer','owner','manager','support','marketing')),
  created_at timestamptz default now()
);
create table if not exists public.staff_invites(
  email text primary key, role text not null check (role in ('owner','manager','support','marketing')),
  created_at timestamptz default now()
);
create table if not exists public.site_settings(key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());
create table if not exists public.user_state(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb not null default '{}', updated_at timestamptz default now());
create table if not exists public.subscriptions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, plan text, status text default 'active', starts_at date, ends_at date, created_at timestamptz default now());
create table if not exists public.orders(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, item text, amount numeric, code text, status text default 'paid', created_at timestamptz default now());
create table if not exists public.discount_codes(code text primary key, pct numeric, active boolean default true, ends_at date);
create table if not exists public.affiliates(id uuid primary key default gen_random_uuid(), name text, code text unique, pct numeric default 10, created_at timestamptz default now());
create table if not exists public.tickets(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, subject text, status text default 'open', created_at timestamptz default now());
create table if not exists public.ticket_replies(id uuid primary key default gen_random_uuid(), ticket_id uuid references public.tickets(id) on delete cascade, author uuid, body text, created_at timestamptz default now());

create or replace function public.is_staff(roles text[] default array['owner','manager','support','marketing']) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role = any(roles)) $$;

-- new user -> profile; staff invite honored ONLY for Google sign-ins (verified email)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare r text:='customer'; prov text:=coalesce(new.raw_app_meta_data->>'provider','email');
begin
  if prov='google' then select role into r from public.staff_invites where lower(email)=lower(new.email); r:=coalesce(r,'customer'); end if;
  insert into public.profiles(id,email,name,phone,role) values(new.id,new.email,
    coalesce(new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'phone', r) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- users cannot change their own role/email
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is not null and not public.is_staff(array['owner']) then new.role:=old.role; new.email:=old.email; end if;
  return new;
end $$;
drop trigger if exists guard_profile_t on public.profiles;
create trigger guard_profile_t before update on public.profiles for each row execute function public.guard_profile();

create or replace function public.validate_code(c text) returns numeric language sql stable security definer set search_path=public as $$
  select pct from public.discount_codes where lower(code)=lower(c) and active and (ends_at is null or ends_at>=current_date) $$;

-- RLS
alter table public.profiles enable row level security; alter table public.staff_invites enable row level security;
alter table public.site_settings enable row level security; alter table public.user_state enable row level security;
alter table public.subscriptions enable row level security; alter table public.orders enable row level security;
alter table public.discount_codes enable row level security; alter table public.affiliates enable row level security;
alter table public.tickets enable row level security; alter table public.ticket_replies enable row level security;

create policy p_sel on public.profiles for select using (id=auth.uid() or public.is_staff());
create policy p_upd on public.profiles for update using (id=auth.uid() or public.is_staff(array['owner'])) with check (id=auth.uid() or public.is_staff(array['owner']));
create policy si_all on public.staff_invites for all using (public.is_staff(array['owner'])) with check (public.is_staff(array['owner']));
create policy ss_sel on public.site_settings for select using (true);
create policy ss_w on public.site_settings for all using (public.is_staff(array['owner','manager','marketing'])) with check (public.is_staff(array['owner','manager','marketing']));
create policy us_own on public.user_state for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy us_staff on public.user_state for select using (public.is_staff());
create policy sub_sel on public.subscriptions for select using (user_id=auth.uid() or public.is_staff());
create policy sub_w on public.subscriptions for all using (public.is_staff(array['owner','manager'])) with check (public.is_staff(array['owner','manager']));
create policy ord_sel on public.orders for select using (user_id=auth.uid() or public.is_staff());
create policy ord_w on public.orders for all using (public.is_staff(array['owner','manager'])) with check (public.is_staff(array['owner','manager']));
create policy dc_w on public.discount_codes for all using (public.is_staff(array['owner','manager','marketing'])) with check (public.is_staff(array['owner','manager','marketing']));
create policy af_w on public.affiliates for all using (public.is_staff(array['owner','manager','marketing'])) with check (public.is_staff(array['owner','manager','marketing']));
create policy tk_sel on public.tickets for select using (user_id=auth.uid() or public.is_staff());
create policy tk_ins on public.tickets for insert with check (user_id=auth.uid());
create policy tk_upd on public.tickets for update using (public.is_staff(array['owner','manager','support']));
create policy tr_sel on public.ticket_replies for select using (public.is_staff() or exists(select 1 from public.tickets t where t.id=ticket_id and t.user_id=auth.uid()));
create policy tr_ins on public.ticket_replies for insert with check (public.is_staff(array['owner','manager','support']) or exists(select 1 from public.tickets t where t.id=ticket_id and t.user_id=auth.uid()));

-- explicit grants (auto-grant is OFF in this project)
grant usage on schema public to anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.staff_invites, public.user_state, public.subscriptions, public.orders, public.discount_codes, public.affiliates, public.tickets, public.ticket_replies to authenticated;
grant execute on function public.validate_code(text) to anon, authenticated;
grant execute on function public.is_staff(text[]) to anon, authenticated;

-- bootstrap owner (Google sign-in with this email becomes owner)
insert into public.staff_invites(email,role) values('onehardset@gmail.com','owner') on conflict (email) do update set role='owner';

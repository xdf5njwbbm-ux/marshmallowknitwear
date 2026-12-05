-- Furniture Source FL Sales Academy
-- Phase 1: accounts, invitations, password resets, the admin activity log and the security model.
--
-- Security model:
--   * Nobody signs up publicly. Employee accounts are created only by the `accept-invite` Edge Function
--     (service role) after a valid, unexpired, one-time invitation token is presented.
--   * Exactly one administrator exists. It is created once with provision_admin(), which only the
--     database owner can run (Supabase SQL editor). A unique index makes a second admin impossible,
--     and no role can be changed from the browser or the API.
--   * Signed-in users read only their own profile; the administrator reads everyone's.
--     Employees can change only their display name.
--   * Invitation and password-reset tokens are stored only as SHA-256 hashes.
--   * The activity log is append-only.

create type public.app_role as enum ('admin', 'employee');
create type public.account_status as enum ('active', 'deactivated');
create type public.invitation_status as enum ('pending', 'accepted', 'revoked');

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text not null check (char_length(email) between 3 and 254),
  full_name       text not null default '' check (char_length(full_name) <= 120),
  role            public.app_role not null default 'employee',
  status          public.account_status not null default 'active',
  invited_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deactivated_at  timestamptz
);

create unique index profiles_email_key on public.profiles (lower(email));
-- At most one row may hold the admin role.
create unique index profiles_single_admin on public.profiles (role) where role = 'admin';

comment on table public.profiles is 'One row per person who can sign in. Created only by the accept-invite Edge Function or provision_admin().';

-- ---------------------------------------------------------------------------
-- Helper functions used by row-level security
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.status = 'active'
  );
$$;

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.status = 'active'
  );
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_active_member() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.is_active_member() to authenticated, service_role;

-- Keeps updated_at current on any table that has one.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profile guards: roles, emails and status never change from the browser
-- ---------------------------------------------------------------------------
create or replace function public.profiles_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  provisioning boolean := coalesce(current_setting('app.provisioning_admin', true), '') = 'on';
begin
  if tg_op = 'INSERT' then
    if new.role = 'admin' and not provisioning then
      raise exception 'Administrator accounts can only be created with provision_admin()'
        using errcode = '42501';
    end if;
    new.email := lower(btrim(new.email));
    new.full_name := btrim(new.full_name);
    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.role = 'admin' and not provisioning then
      raise exception 'The administrator account cannot be deleted' using errcode = '42501';
    end if;
    return old;
  end if;

  -- UPDATE
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.email is distinct from old.email
       or new.role is distinct from old.role
       or new.status is distinct from old.status
       or new.invited_by is distinct from old.invited_by
       or new.created_at is distinct from old.created_at
       or new.deactivated_at is distinct from old.deactivated_at then
      raise exception 'Only the display name can be changed here' using errcode = '42501';
    end if;
  end if;

  if new.role is distinct from old.role and not provisioning then
    raise exception 'Roles cannot be changed' using errcode = '42501';
  end if;

  if new.role = 'admin' and new.status <> 'active' then
    raise exception 'The administrator account cannot be deactivated' using errcode = '42501';
  end if;

  new.email := lower(btrim(new.email));
  new.full_name := btrim(new.full_name);
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_guard_insert before insert on public.profiles
  for each row execute function public.profiles_guard();
create trigger profiles_guard_update before update on public.profiles
  for each row execute function public.profiles_guard();
create trigger profiles_guard_delete before delete on public.profiles
  for each row execute function public.profiles_guard();

-- Keep the profile email in step if the Auth email is ever changed (e.g. by the owner in the dashboard).
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
     set email = lower(new.email)
   where id = new.id and email is distinct from lower(new.email);
  return new;
end;
$$;

revoke all on function public.sync_profile_email() from public, anon, authenticated;

create trigger on_auth_user_email_change
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sync_profile_email();

-- ---------------------------------------------------------------------------
-- Profiles: row-level security and column privileges
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy profiles_read_own_or_admin on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy profiles_update_own_name on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy profiles_admin_update_names on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Invitations
-- ---------------------------------------------------------------------------
create table public.invitations (
  id                uuid primary key default gen_random_uuid(),
  email             text not null
                      check (email = lower(btrim(email))
                             and char_length(email) <= 254
                             and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  full_name         text not null default '' check (char_length(full_name) <= 120),
  token_hash        text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  status            public.invitation_status not null default 'pending',
  expires_at        timestamptz not null default now() + interval '48 hours',
  invited_by        uuid references public.profiles (id) on delete set null,
  send_count        integer not null default 1 check (send_count >= 1),
  last_sent_at      timestamptz not null default now(),
  email_delivered   boolean,
  accepted_at       timestamptz,
  accepted_user_id  uuid references public.profiles (id) on delete set null,
  revoked_at        timestamptz,
  revoked_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- One open invitation per email address. Revoked and accepted ones don't count.
create unique index invitations_one_pending_per_email on public.invitations (email) where status = 'pending';
create index invitations_created_at_idx on public.invitations (created_at desc);

create trigger invitations_touch before update on public.invitations
  for each row execute function public.touch_updated_at();

alter table public.invitations enable row level security;

create policy invitations_admin_read on public.invitations
  for select to authenticated
  using ((select public.is_admin()));

revoke all on table public.invitations from anon, authenticated;
-- Every column except token_hash. Even the admin never reads token hashes.
grant select (id, email, full_name, status, expires_at, invited_by, send_count, last_sent_at,
              email_delivered, accepted_at, accepted_user_id, revoked_at, revoked_by,
              created_at, updated_at)
  on table public.invitations to authenticated;

-- Adds the derived "expired" state the admin screens show.
create view public.invitation_overview
with (security_invoker = true)
as
select
  i.id, i.email, i.full_name, i.status, i.expires_at, i.invited_by, i.send_count, i.last_sent_at,
  i.email_delivered, i.accepted_at, i.accepted_user_id, i.revoked_at, i.revoked_by,
  i.created_at, i.updated_at,
  case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status::text end
    as effective_status
from public.invitations i;

revoke all on table public.invitation_overview from anon, authenticated;
grant select on table public.invitation_overview to authenticated;

-- ---------------------------------------------------------------------------
-- Password resets (service role only)
-- ---------------------------------------------------------------------------
create table public.password_resets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  token_hash    text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  requested_by  text not null check (requested_by in ('self', 'admin')),
  expires_at    timestamptz not null,
  used_at       timestamptz,
  created_at    timestamptz not null default now()
);

create index password_resets_user_idx on public.password_resets (user_id);

alter table public.password_resets enable row level security;
revoke all on table public.password_resets from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Rate limiting for the public Edge Functions (service role only)
-- ---------------------------------------------------------------------------
create table public.rate_limit_hits (
  bucket  text not null,
  hit_at  timestamptz not null default now()
);

create index rate_limit_hits_bucket_idx on public.rate_limit_hits (bucket, hit_at);

alter table public.rate_limit_hits enable row level security;
revoke all on table public.rate_limit_hits from anon, authenticated;

-- Records a hit and returns true if the caller is still within the limit.
create or replace function public.rate_limit_hit(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent integer;
begin
  delete from public.rate_limit_hits
   where bucket = p_bucket and hit_at < now() - make_interval(secs => p_window_seconds);

  select count(*) into recent from public.rate_limit_hits where bucket = p_bucket;
  if recent >= p_max then
    return false;
  end if;

  insert into public.rate_limit_hits (bucket) values (p_bucket);
  return true;
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- ---------------------------------------------------------------------------
-- Admin activity log (append-only)
-- ---------------------------------------------------------------------------
create table public.admin_activity_log (
  id            bigint generated always as identity primary key,
  actor_id      uuid,
  actor_email   text,
  action        text not null check (char_length(action) <= 80),
  target_type   text,
  target_id     text,
  target_label  text,
  details       jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index admin_activity_log_created_idx on public.admin_activity_log (created_at desc);
create index admin_activity_log_target_idx on public.admin_activity_log (target_type, target_id);

create or replace function public.activity_log_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'The activity log cannot be edited or deleted' using errcode = '42501';
end;
$$;

create trigger admin_activity_log_no_update before update or delete on public.admin_activity_log
  for each row execute function public.activity_log_append_only();
create trigger admin_activity_log_no_truncate before truncate on public.admin_activity_log
  for each statement execute function public.activity_log_append_only();

alter table public.admin_activity_log enable row level security;

create policy admin_activity_log_admin_read on public.admin_activity_log
  for select to authenticated
  using ((select public.is_admin()));

revoke all on table public.admin_activity_log from anon, authenticated;
grant select on table public.admin_activity_log to authenticated;

-- ---------------------------------------------------------------------------
-- Admin read functions
-- ---------------------------------------------------------------------------
create or replace function public.admin_employee_directory()
returns table (
  id               uuid,
  email            text,
  full_name        text,
  role             public.app_role,
  status           public.account_status,
  created_at       timestamptz,
  deactivated_at   timestamptz,
  last_sign_in_at  timestamptz,
  invited_by       uuid
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  return query
    select p.id, p.email, p.full_name, p.role, p.status, p.created_at, p.deactivated_at,
           u.last_sign_in_at, p.invited_by
      from public.profiles p
      left join auth.users u on u.id = p.id
     order by p.role, p.created_at desc;
end;
$$;

create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_employees',       count(*) filter (where p.role = 'employee'),
    'active_employees',      count(*) filter (where p.role = 'employee' and p.status = 'active'),
    'deactivated_employees', count(*) filter (where p.role = 'employee' and p.status = 'deactivated'),
    'signed_in_last_7_days', count(*) filter (where p.role = 'employee' and p.status = 'active'
                                              and u.last_sign_in_at > now() - interval '7 days'),
    'never_signed_in',       count(*) filter (where p.role = 'employee' and u.last_sign_in_at is null),
    'pending_invitations',   (select count(*) from public.invitations i
                               where i.status = 'pending' and i.expires_at > now()),
    'expired_invitations',   (select count(*) from public.invitations i
                               where i.status = 'pending' and i.expires_at <= now()),
    'accepted_invitations',  (select count(*) from public.invitations i where i.status = 'accepted'),
    'revoked_invitations',   (select count(*) from public.invitations i where i.status = 'revoked')
  )
  into result
  from public.profiles p
  left join auth.users u on u.id = p.id;

  return result;
end;
$$;

revoke all on function public.admin_employee_directory() from public, anon;
revoke all on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_employee_directory() to authenticated;
grant execute on function public.admin_dashboard_stats() to authenticated;

-- ---------------------------------------------------------------------------
-- Owner-only: create the single administrator, or hand the role to someone else.
-- Run these in the Supabase SQL editor. Nobody can call them from the browser or the API.
-- ---------------------------------------------------------------------------
create or replace function public.provision_admin(p_email text, p_full_name text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id     uuid;
  v_email  text;
begin
  select u.id, lower(u.email) into v_id, v_email
    from auth.users u
   where lower(u.email) = lower(btrim(p_email));

  if v_id is null then
    raise exception 'No Auth user has the email %. Create it first: Authentication -> Users -> Add user (tick Auto Confirm).', p_email;
  end if;

  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'An administrator already exists. Use transfer_admin() to hand the role to someone else.';
  end if;

  if exists (select 1 from public.profiles where id = v_id) then
    raise exception 'That person already has an employee account. Use transfer_admin() instead.';
  end if;

  perform set_config('app.provisioning_admin', 'on', true);
  insert into public.profiles (id, email, full_name, role)
  values (v_id, v_email, coalesce(btrim(p_full_name), ''), 'admin');
  perform set_config('app.provisioning_admin', 'off', true);

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label)
  values (v_id, v_email, 'admin.provisioned', 'profile', v_id::text, v_email);

  return v_id;
end;
$$;

create or replace function public.transfer_admin(p_new_admin_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old  public.profiles%rowtype;
  v_new  public.profiles%rowtype;
begin
  select * into v_new from public.profiles where lower(email) = lower(btrim(p_new_admin_email));
  if v_new.id is null then
    raise exception 'No account has the email %. Invite them first.', p_new_admin_email;
  end if;
  if v_new.status <> 'active' then
    raise exception 'That account is deactivated. Reactivate it first.';
  end if;
  if v_new.role = 'admin' then
    raise exception 'That account is already the administrator.';
  end if;

  select * into v_old from public.profiles where role = 'admin';

  perform set_config('app.provisioning_admin', 'on', true);
  if v_old.id is not null then
    update public.profiles set role = 'employee' where id = v_old.id;
  end if;
  update public.profiles set role = 'admin' where id = v_new.id;
  perform set_config('app.provisioning_admin', 'off', true);

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_new.id, v_new.email, 'admin.transferred', 'profile', v_new.id::text, v_new.email,
          jsonb_build_object('previous_admin', v_old.email));

  return v_new.id;
end;
$$;

revoke all on function public.provision_admin(text, text) from public, anon, authenticated, service_role;
revoke all on function public.transfer_admin(text) from public, anon, authenticated, service_role;

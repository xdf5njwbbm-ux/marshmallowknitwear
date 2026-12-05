-- Furniture Source FL Sales Academy: new-employee onboarding.
--
-- After an employee's first sign-in they see two pages before any training: the owner's welcome video,
-- then a short personal introduction. Answers save as they type, are tied to the employee's account,
-- and are marked complete once submitted. Training stays locked (in the database, not just the app)
-- until the introduction is complete. The administrator manages the video and reads introductions.
--
-- Like the rest of the academy, these tables have row-level security on and no policies: the browser
-- reaches them only through the functions below, which check who is calling.

-- ---------------------------------------------------------------------------
-- Welcome video settings (a single row)
-- ---------------------------------------------------------------------------
create table public.onboarding_settings (
  id           boolean primary key default true check (id),
  video_kind   text not null default 'none' check (video_kind in ('none', 'upload', 'embed')),
  -- Paths inside the private "onboarding-media" storage bucket.
  video_path   text check (video_path ~ '^welcome/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$'),
  embed_url    text check (char_length(embed_url) <= 500),
  poster_path  text check (poster_path ~ '^welcome/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$'),
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles (id) on delete set null,
  constraint onboarding_video_matches_kind check (
    (video_kind = 'none' and video_path is null and embed_url is null)
    or (video_kind = 'upload' and video_path is not null and embed_url is null)
    or (video_kind = 'embed' and embed_url is not null and video_path is null)
  )
);

insert into public.onboarding_settings default values;

comment on table public.onboarding_settings is 'The owner''s welcome video shown on the first onboarding page. One row.';

-- ---------------------------------------------------------------------------
-- Personal introductions (one per employee)
-- ---------------------------------------------------------------------------
create table public.employee_introductions (
  user_id          uuid primary key references public.profiles (id) on delete cascade,
  about_me         text not null default '' check (char_length(about_me) <= 2000),
  hobbies          text not null default '' check (char_length(hobbies) <= 2000),
  days_off         text not null default '' check (char_length(days_off) <= 2000),
  passions         text not null default '' check (char_length(passions) <= 2000),
  fun_fact         text not null default '' check (char_length(fun_fact) <= 2000),
  looking_forward  text not null default '' check (char_length(looking_forward) <= 2000),
  welcome_seen_at  timestamptz,
  started_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  completed_at     timestamptz
);

comment on table public.employee_introductions is
  'Onboarding answers. completed_at is set once, when the employee submits; training unlocks after that.';

alter table public.onboarding_settings enable row level security;
alter table public.employee_introductions enable row level security;
revoke all on table public.onboarding_settings from anon, authenticated;
revoke all on table public.employee_introductions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Internal helpers
-- ---------------------------------------------------------------------------
create or replace function public.onboarding_require_employee()
returns public.profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.profiles%rowtype;
begin
  select * into v from public.profiles p where p.id = auth.uid() and p.role = 'employee' and p.status = 'active';
  if v.id is null then
    raise exception 'Only active employees can do that.' using errcode = '42501';
  end if;
  return v;
end;
$$;

create or replace function public.onboarding_video_json()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'kind', s.video_kind,
    'video_path', s.video_path,
    'embed_url', s.embed_url,
    'poster_path', s.poster_path,
    'updated_at', s.updated_at
  )
  from public.onboarding_settings s
  limit 1;
$$;

create or replace function public.onboarding_answered(i public.employee_introductions)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
    from unnest(array[i.about_me, i.hobbies, i.days_off, i.passions, i.fun_fact, i.looking_forward]) a
   where btrim(coalesce(a, ''), E' \t\r\n') <> '';
$$;

-- Training is for employees who have finished onboarding. Every employee training function calls this.
create or replace function public.cert_require_employee()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or not exists (
    select 1 from public.profiles p where p.id = v_user and p.role = 'employee' and p.status = 'active'
  ) then
    raise exception 'Only active employees can do that.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.employee_introductions i where i.user_id = v_user and i.completed_at is not null
  ) then
    raise exception 'Finish your welcome and introduction before starting training.' using errcode = 'P0001';
  end if;
  return v_user;
end;
$$;

-- ---------------------------------------------------------------------------
-- Employee API
-- ---------------------------------------------------------------------------

-- Where the signed-in person is in onboarding, their saved answers and the welcome video.
create or replace function public.onboarding_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
  i    public.employee_introductions%rowtype;
begin
  select * into v_me from public.profiles p where p.id = auth.uid() and p.status = 'active';
  if v_me.id is null then
    raise exception 'Only active academy members can do that.' using errcode = '42501';
  end if;
  select * into i from public.employee_introductions x where x.user_id = v_me.id;

  return jsonb_build_object(
    'required', v_me.role = 'employee' and i.completed_at is null,
    'step', case
              when v_me.role <> 'employee' then 'not_needed'
              when i.completed_at is not null then 'complete'
              when i.welcome_seen_at is not null then 'introduction'
              else 'welcome'
            end,
    'answers', jsonb_build_object(
      'about_me', coalesce(i.about_me, ''),
      'hobbies', coalesce(i.hobbies, ''),
      'days_off', coalesce(i.days_off, ''),
      'passions', coalesce(i.passions, ''),
      'fun_fact', coalesce(i.fun_fact, ''),
      'looking_forward', coalesce(i.looking_forward, '')
    ),
    'welcome_seen_at', i.welcome_seen_at,
    'completed_at', i.completed_at,
    'video', public.onboarding_video_json()
  );
end;
$$;

-- Saves progress: any subset of the six answers, and/or that the welcome page was seen.
-- Answers are stored as typed (up to 2,000 characters each); they're tidied when submitted.
create or replace function public.onboarding_save(p_answers jsonb default '{}'::jsonb, p_welcome_seen boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype := public.onboarding_require_employee();
  v_keys constant text[] := array['about_me', 'hobbies', 'days_off', 'passions', 'fun_fact', 'looking_forward'];
  v_answers jsonb := coalesce(p_answers, '{}'::jsonb);
  k text;
begin
  if jsonb_typeof(v_answers) <> 'object' then
    raise exception 'Answers must be sent as an object.' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(v_answers) loop
    if not (k = any (v_keys)) then
      raise exception 'Unknown question: %', k using errcode = '22023';
    end if;
    if jsonb_typeof(v_answers -> k) <> 'string' then
      raise exception 'Each answer must be text.' using errcode = '22023';
    end if;
    if char_length(v_answers ->> k) > 2000 then
      raise exception 'Keep each answer under 2,000 characters.' using errcode = '22023';
    end if;
  end loop;

  insert into public.employee_introductions (user_id) values (v_me.id) on conflict (user_id) do nothing;

  if exists (select 1 from public.employee_introductions x where x.user_id = v_me.id and x.completed_at is not null) then
    raise exception 'Your introduction is already submitted.' using errcode = 'P0001';
  end if;

  update public.employee_introductions x set
    about_me        = coalesce(v_answers ->> 'about_me', x.about_me),
    hobbies         = coalesce(v_answers ->> 'hobbies', x.hobbies),
    days_off        = coalesce(v_answers ->> 'days_off', x.days_off),
    passions        = coalesce(v_answers ->> 'passions', x.passions),
    fun_fact        = coalesce(v_answers ->> 'fun_fact', x.fun_fact),
    looking_forward = coalesce(v_answers ->> 'looking_forward', x.looking_forward),
    welcome_seen_at = case when p_welcome_seen then coalesce(x.welcome_seen_at, now()) else x.welcome_seen_at end,
    updated_at      = now()
  where x.user_id = v_me.id;

  return public.onboarding_status();
end;
$$;

-- Submits the introduction: every question needs an answer. Marks onboarding complete (once),
-- logs it, and returns the first lesson so the app can go straight into training.
create or replace function public.onboarding_complete(p_answers jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_me      public.profiles%rowtype := public.onboarding_require_employee();
  i         public.employee_introductions%rowtype;
  v_ws      constant text := E' \t\r\n';
  v_missing text[] := '{}';
  v_start   record;
begin
  perform public.onboarding_save(p_answers, true);
  select * into i from public.employee_introductions x where x.user_id = v_me.id for update;

  if btrim(i.about_me, v_ws) = '' then v_missing := v_missing || 'about you'::text; end if;
  if btrim(i.hobbies, v_ws) = '' then v_missing := v_missing || 'hobbies'::text; end if;
  if btrim(i.days_off, v_ws) = '' then v_missing := v_missing || 'days off'::text; end if;
  if btrim(i.passions, v_ws) = '' then v_missing := v_missing || 'passions'::text; end if;
  if btrim(i.fun_fact, v_ws) = '' then v_missing := v_missing || 'fun fact'::text; end if;
  if btrim(i.looking_forward, v_ws) = '' then v_missing := v_missing || 'looking forward to'::text; end if;
  if cardinality(v_missing) > 0 then
    raise exception 'Answer every question before you finish (still empty: %).', array_to_string(v_missing, ', ')
      using errcode = '22023';
  end if;

  update public.employee_introductions x set
    about_me        = btrim(x.about_me, v_ws),
    hobbies         = btrim(x.hobbies, v_ws),
    days_off        = btrim(x.days_off, v_ws),
    passions        = btrim(x.passions, v_ws),
    fun_fact        = btrim(x.fun_fact, v_ws),
    looking_forward = btrim(x.looking_forward, v_ws),
    completed_at    = now(),
    updated_at      = now()
  where x.user_id = v_me.id
  returning * into i;

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_me.id, v_me.email, 'onboarding.completed', 'profile', v_me.id::text,
          coalesce(nullif(v_me.full_name, ''), v_me.email), '{}'::jsonb);

  select l.id as lesson_id, l.category_id
    into v_start
    from public.cert_lessons l
    join public.cert_categories c on c.id = l.category_id
   where c.published and not l.retired and l.content_status = 'published'
   order by c.sort_order, l.sort_order
   limit 1;

  return jsonb_build_object(
    'completed_at', i.completed_at,
    'start', case when v_start.lesson_id is null then null
                  else jsonb_build_object('category', v_start.category_id, 'lesson', v_start.lesson_id) end
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Administrator API
-- ---------------------------------------------------------------------------

-- One employee's introduction. Answers are shown once submitted; before that, just progress.
create or replace function public.admin_employee_introduction(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_emp public.profiles%rowtype;
  i     public.employee_introductions%rowtype;
begin
  perform public.cert_require_admin();
  v_emp := public.cert_require_employee_target(p_user);
  select * into i from public.employee_introductions x where x.user_id = v_emp.id;

  return jsonb_build_object(
    'status', case when i.completed_at is not null then 'complete'
                   when i.user_id is not null then 'in_progress'
                   else 'not_started' end,
    'answered', case when i.user_id is null then 0 else public.onboarding_answered(i) end,
    'total', 6,
    'welcome_seen_at', i.welcome_seen_at,
    'started_at', i.started_at,
    'completed_at', i.completed_at,
    'answers', case when i.completed_at is null then null else jsonb_build_object(
      'about_me', i.about_me,
      'hobbies', i.hobbies,
      'days_off', i.days_off,
      'passions', i.passions,
      'fun_fact', i.fun_fact,
      'looking_forward', i.looking_forward
    ) end
  );
end;
$$;

-- The welcome video and where every employee is in onboarding.
create or replace function public.admin_onboarding_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.cert_require_admin();
  return jsonb_build_object(
    'video', public.onboarding_video_json(),
    'employees', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', p.id,
               'full_name', p.full_name,
               'email', p.email,
               'account_status', p.status,
               'status', case when i.completed_at is not null then 'complete'
                              when i.user_id is not null then 'in_progress'
                              else 'not_started' end,
               'answered', case when i.user_id is null then 0 else public.onboarding_answered(i) end,
               'completed_at', i.completed_at
             ) order by (i.completed_at is null) desc, lower(nullif(p.full_name, '')), lower(p.email))
        from public.profiles p
        left join public.employee_introductions i on i.user_id = p.id
       where p.role = 'employee'
    ), '[]'::jsonb)
  );
end;
$$;

-- Sets the welcome video: an uploaded file, an approved video link (YouTube, Vimeo or Loom), or none.
create or replace function public.admin_set_onboarding_video(
  p_kind text,
  p_video_path text default null,
  p_embed_url text default null,
  p_poster_path text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin public.profiles%rowtype := public.cert_require_admin();
  v_path_re constant text := '^welcome/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$';
  v_url text := nullif(btrim(coalesce(p_embed_url, '')), '');
begin
  if p_kind is null or p_kind not in ('none', 'upload', 'embed') then
    raise exception 'Choose an uploaded video, a video link, or no video.' using errcode = '22023';
  end if;
  if p_kind = 'upload' and (p_video_path is null or p_video_path !~ v_path_re) then
    raise exception 'Upload the video file first.' using errcode = '22023';
  end if;
  if p_kind = 'embed' and (
       v_url is null or char_length(v_url) > 500
       or v_url !~* '^https://(((www|m)\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|loom\.com)|player\.vimeo\.com)/'
     ) then
    raise exception 'Use a YouTube, Vimeo or Loom link that starts with https://' using errcode = '22023';
  end if;
  if p_poster_path is not null and p_poster_path !~ v_path_re then
    raise exception 'That thumbnail file name isn''t valid.' using errcode = '22023';
  end if;

  update public.onboarding_settings s set
    video_kind  = p_kind,
    video_path  = case when p_kind = 'upload' then p_video_path end,
    embed_url   = case when p_kind = 'embed' then v_url end,
    poster_path = p_poster_path,
    updated_at  = now(),
    updated_by  = v_admin.id;

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'onboarding.video_updated', 'onboarding', 'welcome_video', 'Welcome video',
          jsonb_build_object('kind', p_kind, 'thumbnail', p_poster_path is not null));

  return public.onboarding_video_json();
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage for the welcome video and its thumbnail (private; signed-in members read, admin writes).
-- Skipped on plain PostgreSQL (the local test database has no storage schema).
-- ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'storage schema not found; skipping the onboarding-media bucket';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('onboarding-media', 'onboarding-media', false, 52428800,
          array['video/mp4', 'video/quicktime', 'video/webm', 'image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do update
    set public = false,
        file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

  execute 'drop policy if exists onboarding_media_member_read on storage.objects';
  execute 'drop policy if exists onboarding_media_admin_insert on storage.objects';
  execute 'drop policy if exists onboarding_media_admin_update on storage.objects';
  execute 'drop policy if exists onboarding_media_admin_delete on storage.objects';

  execute $p$create policy onboarding_media_member_read on storage.objects
    for select to authenticated
    using (bucket_id = 'onboarding-media' and (select public.is_active_member()))$p$;
  execute $p$create policy onboarding_media_admin_insert on storage.objects
    for insert to authenticated
    with check (bucket_id = 'onboarding-media' and (select public.is_admin()) and name like 'welcome/%')$p$;
  execute $p$create policy onboarding_media_admin_update on storage.objects
    for update to authenticated
    using (bucket_id = 'onboarding-media' and (select public.is_admin()))
    with check (bucket_id = 'onboarding-media' and (select public.is_admin()) and name like 'welcome/%')$p$;
  execute $p$create policy onboarding_media_admin_delete on storage.objects
    for delete to authenticated
    using (bucket_id = 'onboarding-media' and (select public.is_admin()))$p$;
end
$do$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'onboarding_require_employee()', 'onboarding_video_json()',
    'onboarding_answered(public.employee_introductions)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;

  foreach f in array array[
    'onboarding_status()', 'onboarding_save(jsonb, boolean)', 'onboarding_complete(jsonb)',
    'admin_employee_introduction(uuid)', 'admin_onboarding_overview()',
    'admin_set_onboarding_video(text, text, text, text)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

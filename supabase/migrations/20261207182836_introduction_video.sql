-- Furniture Source FL Sales Academy: the Introduction (onboarding) video must be watched in full.
--
-- The Introduction now opens from My Sales Certifications. Its welcome video is an uploaded file only (links can't
-- be verified), and the database tracks how far each employee has watched. Progress can only move forward at the
-- speed the video plays, so skipping ahead (in the app or by calling the API) doesn't count, and refreshing or
-- reopening the page resumes from the saved point. The NEXT step (welcome_seen) and finishing the introduction are
-- refused until the video has been watched to the end. With no video uploaded, there's nothing to watch.
--
-- Employees can also see their certification overview before finishing the Introduction (it shows everything
-- locked); lessons and exams still require a finished Introduction (cert_require_employee).

-- ---------------------------------------------------------------------------
-- Video settings: uploads only, with the video's length
-- ---------------------------------------------------------------------------
update public.onboarding_settings
   set video_kind = 'none', embed_url = null, updated_at = now()
 where video_kind = 'embed';

alter table public.onboarding_settings
  drop constraint if exists onboarding_settings_video_kind_check,
  drop constraint if exists onboarding_video_matches_kind,
  add column if not exists video_duration numeric(10, 3)
    check (video_duration is null or (video_duration > 0 and video_duration <= 36000));

alter table public.onboarding_settings
  add constraint onboarding_settings_video_kind_check check (video_kind in ('none', 'upload')),
  add constraint onboarding_video_matches_kind check (
    embed_url is null
    and ((video_kind = 'none' and video_path is null and video_duration is null)
         or (video_kind = 'upload' and video_path is not null))
  );

comment on column public.onboarding_settings.video_duration is
  'Length of the uploaded video in seconds, read from the file when it''s uploaded.';

-- ---------------------------------------------------------------------------
-- Each employee's watch progress
-- ---------------------------------------------------------------------------
alter table public.employee_introductions
  add column if not exists video_path         text,
  add column if not exists video_furthest     numeric(10, 3) not null default 0 check (video_furthest >= 0),
  add column if not exists video_duration     numeric(10, 3) check (video_duration is null or video_duration > 0),
  add column if not exists video_progress_at  timestamptz,
  add column if not exists video_completed_at timestamptz;

comment on column public.employee_introductions.video_furthest is
  'Furthest point (seconds) watched in the video named by video_path. Only moves forward at playback speed.';

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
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
    'embed_url', null,
    'poster_path', s.poster_path,
    'duration', s.video_duration,
    'updated_at', s.updated_at
  )
  from public.onboarding_settings s
  limit 1;
$$;

-- Where an employee stands with the current video.
create or replace function public.onboarding_video_progress_json(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.onboarding_settings%rowtype;
  i public.employee_introductions%rowtype;
  v_current boolean;
begin
  select * into s from public.onboarding_settings limit 1;
  select * into i from public.employee_introductions x where x.user_id = p_user;
  -- Progress counts only for the video that's up now (a replaced video starts over, unless already finished).
  v_current := s.video_kind = 'upload' and i.video_path is not distinct from s.video_path;
  return jsonb_build_object(
    'required', s.video_kind = 'upload',
    'furthest', case when v_current then coalesce(i.video_furthest, 0) else 0 end,
    'duration', coalesce(s.video_duration, case when v_current then i.video_duration end),
    'completed', s.video_kind <> 'upload' or i.video_completed_at is not null or i.completed_at is not null,
    'completed_at', i.video_completed_at
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Employee API
-- ---------------------------------------------------------------------------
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
    'video', public.onboarding_video_json(),
    'video_progress', case when v_me.role = 'employee' then public.onboarding_video_progress_json(v_me.id) end
  );
end;
$$;

-- Records how far the employee has watched. p_position is where the player is now; p_duration is the length the
-- player reports (used only when the upload didn't record one). Progress can't move further than the time that has
-- passed since the last report allows (a little faster than real time, for timing jitter), so jumping ahead
-- doesn't count. Reaching the last second marks the video watched.
create or replace function public.onboarding_video_progress(p_position numeric, p_duration numeric default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_me     public.profiles%rowtype := public.onboarding_require_employee();
  s        public.onboarding_settings%rowtype;
  i        public.employee_introductions%rowtype;
  v_len    numeric;
  v_allow  numeric;
  v_next   numeric;
begin
  if p_position is null or p_position < 0 or p_position > 36000 then
    raise exception 'That video position isn''t valid.' using errcode = '22023';
  end if;
  if p_duration is not null and (p_duration <= 0 or p_duration > 36000) then
    raise exception 'That video length isn''t valid.' using errcode = '22023';
  end if;

  select * into s from public.onboarding_settings limit 1;
  insert into public.employee_introductions (user_id) values (v_me.id) on conflict (user_id) do nothing;
  select * into i from public.employee_introductions x where x.user_id = v_me.id for update;

  if s.video_kind <> 'upload' or i.completed_at is not null or i.video_completed_at is not null then
    return public.onboarding_video_progress_json(v_me.id);
  end if;

  -- A different video than last time: start over.
  if i.video_path is distinct from s.video_path then
    update public.employee_introductions x set
      video_path = s.video_path, video_furthest = 0, video_duration = null, video_progress_at = null
    where x.user_id = v_me.id
    returning * into i;
  end if;

  v_len := coalesce(s.video_duration, i.video_duration, p_duration);
  v_allow := case
               when i.video_progress_at is null then 4
               else extract(epoch from (clock_timestamp() - i.video_progress_at)) * 1.25 + 4
             end;
  v_next := greatest(i.video_furthest, least(p_position, i.video_furthest + v_allow, coalesce(v_len, p_position)));

  update public.employee_introductions x set
    video_furthest     = v_next,
    video_duration     = coalesce(x.video_duration, case when s.video_duration is null then p_duration end),
    video_progress_at  = clock_timestamp(),
    video_completed_at = case when v_len is not null and v_next >= v_len - 1 then clock_timestamp() end,
    updated_at         = now()
  where x.user_id = v_me.id;

  return public.onboarding_video_progress_json(v_me.id);
end;
$$;

-- Same as before, except moving past the welcome page needs the whole video watched.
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

  if p_welcome_seen and not (public.onboarding_video_progress_json(v_me.id) ->> 'completed')::boolean then
    raise exception 'Please watch the entire video to continue.' using errcode = 'P0001';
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

-- The certification overview (everything shows as locked) is visible before the Introduction is finished, so
-- My Sales Certifications can show the Introduction as the first step. Lessons and exams still need it finished.
create or replace function public.cert_my_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user  uuid := (public.onboarding_require_employee()).id;
  r       record;
  e       jsonb;
  v_out   jsonb := '[]'::jsonb;
begin
  for r in select id from public.cert_categories order by sort_order loop
    e := public.cert_evaluate(v_user, r.id);
    v_out := v_out || jsonb_build_array(e - 'lessons' - 'assessments');
  end loop;
  return v_out;
end;
$$;

-- ---------------------------------------------------------------------------
-- Administrator API
-- ---------------------------------------------------------------------------
drop function if exists public.admin_set_onboarding_video(text, text, text, text);

-- Sets the Introduction video: an uploaded file (with its length in seconds) or none.
create or replace function public.admin_set_onboarding_video(
  p_kind text,
  p_video_path text default null,
  p_poster_path text default null,
  p_duration numeric default null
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
  s public.onboarding_settings%rowtype;
begin
  if p_kind is null or p_kind not in ('none', 'upload') then
    raise exception 'Choose an uploaded video or no video.' using errcode = '22023';
  end if;
  if p_kind = 'upload' and (p_video_path is null or p_video_path !~ v_path_re) then
    raise exception 'Upload the video file first.' using errcode = '22023';
  end if;
  if p_duration is not null and (p_duration <= 0 or p_duration > 36000) then
    raise exception 'That video length isn''t valid.' using errcode = '22023';
  end if;
  if p_poster_path is not null and p_poster_path !~ v_path_re then
    raise exception 'That thumbnail file name isn''t valid.' using errcode = '22023';
  end if;

  select * into s from public.onboarding_settings limit 1;
  update public.onboarding_settings x set
    video_kind     = p_kind,
    video_path     = case when p_kind = 'upload' then p_video_path end,
    embed_url      = null,
    -- Keep the recorded length when only the thumbnail changes on the same video.
    video_duration = case
                       when p_kind <> 'upload' then null
                       when p_duration is not null then p_duration
                       when s.video_path is not distinct from p_video_path then s.video_duration
                     end,
    poster_path    = p_poster_path,
    updated_at     = now(),
    updated_by     = v_admin.id;

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'onboarding.video_updated', 'onboarding', 'welcome_video', 'Introduction video',
          jsonb_build_object('kind', p_kind, 'thumbnail', p_poster_path is not null, 'seconds', p_duration));

  return public.onboarding_video_json();
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------
revoke all on function public.onboarding_video_progress_json(uuid) from public, anon, authenticated;
revoke all on function public.onboarding_video_json() from public, anon, authenticated;

do $$
declare f text;
begin
  foreach f in array array[
    'onboarding_status()', 'onboarding_save(jsonb, boolean)', 'onboarding_video_progress(numeric, numeric)',
    'cert_my_overview()', 'admin_set_onboarding_video(text, text, text, numeric)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Furniture Source FL Sales Academy
-- Phase 2: product-category certifications.
--
-- Every furniture category has its own pathway: lessons (each with a knowledge check), category exams and a
-- final exam. An employee is authorized to sell a category only while its status is `certified`.
--
-- Security model:
--   * Every certification table is closed to the browser (no grants, RLS on, no policies). Everything goes
--     through the SECURITY DEFINER functions below, which check who is calling.
--   * Questions and their correct answers never leave the database for employees. Attempts are graded here.
--   * Prerequisites are enforced here: lessons in order, a lesson's knowledge check after the lesson, category
--     exams after every lesson and check, the final exam after every other exam, and a review of missed
--     questions before a retake.
--   * Status is computed from the records every time, so nothing can drift or be set by hand. There is no
--     function that marks anyone certified: only passing attempts can.
--   * Administrator overrides (assign training, require a retake, suspend, reinstate, require retraining) need
--     a reason, can only remove or pause authorization, and are written to the append-only activity log and
--     to the employee's own training history.

create type public.cert_status as enum ('locked', 'in_progress', 'exam_required', 'failed', 'certified', 'suspended');
create type public.cert_assessment_kind as enum (
  'lesson_check', 'identification', 'configuration', 'materials', 'brand', 'scenario', 'protection_plan', 'final'
);
create type public.cert_content_status as enum ('published', 'awaiting_content');

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------
create table public.cert_categories (
  id                text primary key check (id ~ '^[a-z][a-z_]{1,39}$'),
  name              text not null check (char_length(name) between 2 and 80),
  description       text not null default '',
  sort_order        integer not null default 0,
  published         boolean not null default false,
  -- Bumped when the administrator requires retraining. Progress from earlier cycles is kept as history
  -- but no longer counts.
  cycle             integer not null default 1 check (cycle >= 1),
  cycle_started_at  timestamptz not null default now(),
  cycle_reason      text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table public.cert_lessons (
  id              uuid primary key default gen_random_uuid(),
  key             text not null unique check (key ~ '^[a-z0-9_.-]{3,80}$'),
  category_id     text not null references public.cert_categories (id),
  title           text not null check (char_length(title) between 2 and 120),
  summary         text not null default '',
  body            text not null default '',
  topics          text[] not null default '{}',
  minutes         integer not null default 5 check (minutes between 1 and 120),
  sort_order      integer not null,
  required        boolean not null default true,
  content_status  public.cert_content_status not null default 'published',
  awaiting_note   text,
  retired         boolean not null default false,
  updated_at      timestamptz not null default now()
);

create index cert_lessons_category_idx on public.cert_lessons (category_id, sort_order);

create table public.cert_assessments (
  id                   uuid primary key default gen_random_uuid(),
  key                  text not null unique check (key ~ '^[a-z0-9_.-]{3,80}$'),
  category_id          text not null references public.cert_categories (id),
  lesson_id            uuid references public.cert_lessons (id),
  kind                 public.cert_assessment_kind not null,
  title                text not null check (char_length(title) between 2 and 120),
  description          text not null default '',
  pass_percent         integer not null check (pass_percent between 1 and 100),
  question_count       integer not null check (question_count between 1 and 100),
  -- The final exam draws from every published question bank in its category, plus its own.
  draws_from_category  boolean not null default false,
  sort_order           integer not null,
  required             boolean not null default true,
  content_status       public.cert_content_status not null default 'published',
  awaiting_note        text,
  retired              boolean not null default false,
  updated_at           timestamptz not null default now(),
  check ((kind = 'lesson_check') = (lesson_id is not null))
);

create index cert_assessments_category_idx on public.cert_assessments (category_id, sort_order);
create unique index cert_assessments_one_check_per_lesson on public.cert_assessments (lesson_id) where not retired;

create table public.cert_questions (
  id              uuid primary key default gen_random_uuid(),
  key             text not null unique check (key ~ '^[a-z0-9_.-]{3,100}$'),
  assessment_id   uuid not null references public.cert_assessments (id),
  prompt          text not null check (char_length(prompt) between 5 and 1000),
  options         jsonb not null,
  correct_option  text not null,
  explanation     text not null default '',
  active          boolean not null default true,
  updated_at      timestamptz not null default now(),
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  check (jsonb_path_exists(options, '$[*] ? (@.id == $c)', jsonb_build_object('c', correct_option)))
);

create index cert_questions_assessment_idx on public.cert_questions (assessment_id) where active;

-- ---------------------------------------------------------------------------
-- Progress
-- ---------------------------------------------------------------------------
create table public.cert_lesson_progress (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  lesson_id     uuid not null references public.cert_lessons (id),
  cycle         integer not null,
  completed_at  timestamptz not null default now(),
  -- Set when the administrator assigns the lesson again. The row stays as history.
  reset_at      timestamptz,
  reset_reason  text
);

create unique index cert_lesson_progress_current
  on public.cert_lesson_progress (user_id, lesson_id, cycle) where reset_at is null;

create table public.cert_attempts (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  assessment_id       uuid not null references public.cert_assessments (id),
  category_id         text not null references public.cert_categories (id),
  cycle               integer not null,
  question_ids        uuid[] not null check (cardinality(question_ids) >= 1),
  option_orders       jsonb not null default '{}'::jsonb,
  pass_percent        integer not null,
  started_at          timestamptz not null default now(),
  submitted_at        timestamptz,
  correct_count       integer,
  total_count         integer,
  score_percent       integer,
  passed              boolean,
  -- A failed attempt must be reviewed before the next try.
  reviewed_at         timestamptz,
  -- Set when the administrator requires a retake or assigns the lesson again. Kept as history.
  invalidated_at      timestamptz,
  invalidated_reason  text,
  invalidated_by      uuid,
  -- Open attempts are closed when the category requires retraining.
  abandoned_at        timestamptz
);

create unique index cert_attempts_one_open
  on public.cert_attempts (user_id, assessment_id) where submitted_at is null and abandoned_at is null;
create index cert_attempts_user_idx on public.cert_attempts (user_id, category_id, cycle);

create table public.cert_attempt_answers (
  attempt_id     uuid not null references public.cert_attempts (id) on delete cascade,
  question_id    uuid not null references public.cert_questions (id),
  chosen_option  text not null,
  is_correct     boolean,
  answered_at    timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

-- ---------------------------------------------------------------------------
-- Administrator actions
-- ---------------------------------------------------------------------------
create table public.cert_suspensions (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  category_id   text not null references public.cert_categories (id),
  reason        text not null,
  suspended_by  uuid,
  suspended_at  timestamptz not null default now(),
  lifted_at     timestamptz,
  lifted_by     uuid,
  lift_reason   text
);

create unique index cert_suspensions_one_active
  on public.cert_suspensions (user_id, category_id) where lifted_at is null;

create table public.cert_assignments (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  category_id    text not null references public.cert_categories (id),
  cycle          integer not null,
  kind           text not null check (kind in ('lesson', 'retake')),
  lesson_id      uuid references public.cert_lessons (id),
  assessment_id  uuid references public.cert_assessments (id),
  reason         text not null,
  assigned_by    uuid,
  assigned_at    timestamptz not null default now(),
  completed_at   timestamptz,
  check ((kind = 'lesson') = (lesson_id is not null)),
  check ((kind = 'retake') = (assessment_id is not null))
);

-- Each employee's training history. Append-only, like the admin activity log.
create table public.cert_events (
  id           bigint generated always as identity primary key,
  user_id      uuid not null,
  category_id  text not null,
  cycle        integer not null,
  event        text not null check (char_length(event) <= 60),
  detail       jsonb not null default '{}'::jsonb,
  actor_id     uuid,
  created_at   timestamptz not null default now()
);

create index cert_events_user_idx on public.cert_events (user_id, category_id, created_at desc);

create trigger cert_events_no_update before update or delete on public.cert_events
  for each row execute function public.activity_log_append_only();
create trigger cert_events_no_truncate before truncate on public.cert_events
  for each statement execute function public.activity_log_append_only();

create trigger cert_categories_touch before update on public.cert_categories
  for each row execute function public.touch_updated_at();
create trigger cert_lessons_touch before update on public.cert_lessons
  for each row execute function public.touch_updated_at();
create trigger cert_assessments_touch before update on public.cert_assessments
  for each row execute function public.touch_updated_at();
create trigger cert_questions_touch before update on public.cert_questions
  for each row execute function public.touch_updated_at();

-- Closed to the browser: RLS on, no policies, no grants. Only the functions below read or write these.
do $$
declare t text;
begin
  foreach t in array array['cert_categories', 'cert_lessons', 'cert_assessments', 'cert_questions',
                           'cert_lesson_progress', 'cert_attempts', 'cert_attempt_answers', 'cert_suspensions',
                           'cert_assignments', 'cert_events']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- The five categories. Content is loaded by later migrations.
-- ---------------------------------------------------------------------------
insert into public.cert_categories (id, name, description, sort_order, published) values
  ('bedroom', 'Bedroom Furniture',
   'Beds, headboards, nightstands, dressers, chests, mirrors, armoires and bedroom sets.', 1, true),
  ('living_room', 'Living Room Furniture',
   'Sofas, sectionals, recliners, sleepers, accent chairs, tables and entertainment pieces.', 2, false),
  ('dining_room', 'Dining Room Furniture',
   'Dining tables, chairs, benches, servers, buffets, china cabinets and dining sets.', 3, false),
  ('mattresses', 'Mattresses and Bedding',
   'Mattress types, sizes, firmness, construction, adjustable bases, foundations and warranties.', 4, false),
  ('home_office', 'Home Office and Occasional Furniture',
   'Desks, office chairs, bookcases, filing cabinets, storage and occasional furniture.', 5, false);

-- ---------------------------------------------------------------------------
-- Internal helpers (not callable from the browser)
-- ---------------------------------------------------------------------------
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
  return v_user;
end;
$$;

create or replace function public.cert_require_admin()
returns public.profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_admin public.profiles%rowtype;
begin
  select * into v_admin from public.profiles p
   where p.id = auth.uid() and p.role = 'admin' and p.status = 'active';
  if v_admin.id is null then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  return v_admin;
end;
$$;

create or replace function public.cert_require_reason(p_reason text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text := btrim(regexp_replace(coalesce(p_reason, ''), '\s+', ' ', 'g'));
begin
  if char_length(v) < 5 then
    raise exception 'Give a reason (at least 5 characters). It is saved in the activity log.' using errcode = '22023';
  end if;
  if char_length(v) > 500 then
    raise exception 'Keep the reason under 500 characters.' using errcode = '22023';
  end if;
  return v;
end;
$$;

create or replace function public.cert_require_employee_target(p_user uuid)
returns public.profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.profiles%rowtype;
begin
  select * into v from public.profiles p where p.id = p_user and p.role = 'employee';
  if v.id is null then
    raise exception 'That employee doesn''t exist.' using errcode = 'P0002';
  end if;
  return v;
end;
$$;

create or replace function public.cert_passed(p_user uuid, p_assessment uuid, p_cycle integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.cert_attempts t
     where t.user_id = p_user and t.assessment_id = p_assessment and t.cycle = p_cycle
       and t.passed and t.invalidated_at is null and t.abandoned_at is null
  );
$$;

-- Latest graded attempt that still counts.
create or replace function public.cert_last_attempt(p_user uuid, p_assessment uuid, p_cycle integer)
returns public.cert_attempts
language sql
stable
security definer
set search_path = ''
as $$
  select t.* from public.cert_attempts t
   where t.user_id = p_user and t.assessment_id = p_assessment and t.cycle = p_cycle
     and t.submitted_at is not null and t.invalidated_at is null and t.abandoned_at is null
   order by t.submitted_at desc
   limit 1;
$$;

create or replace function public.cert_open_attempt(p_user uuid, p_assessment uuid, p_cycle integer)
returns public.cert_attempts
language sql
stable
security definer
set search_path = ''
as $$
  select t.* from public.cert_attempts t
   where t.user_id = p_user and t.assessment_id = p_assessment and t.cycle = p_cycle
     and t.submitted_at is null and t.abandoned_at is null
   limit 1;
$$;

create or replace function public.cert_best_score(p_user uuid, p_assessment uuid, p_cycle integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select max(t.score_percent) from public.cert_attempts t
   where t.user_id = p_user and t.assessment_id = p_assessment and t.cycle = p_cycle
     and t.submitted_at is not null and t.invalidated_at is null and t.abandoned_at is null;
$$;

-- How many active questions an attempt can draw from.
create or replace function public.cert_bank_size(p_assessment uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
    from public.cert_assessments a
    join public.cert_questions q on q.active
   where a.id = p_assessment
     and (q.assessment_id = a.id
          or (a.draws_from_category and q.assessment_id in (
                select x.id from public.cert_assessments x
                 where x.category_id = a.category_id and not x.retired and x.content_status = 'published')));
$$;

create or replace function public.cert_date(p_ts timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select to_char(p_ts at time zone 'America/New_York', 'Mon FMDD, YYYY');
$$;

-- ---------------------------------------------------------------------------
-- The status engine. Everything shown to employees and the administrator comes from here.
-- ---------------------------------------------------------------------------
create or replace function public.cert_evaluate(p_user uuid, p_category text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c               public.cert_categories%rowtype;
  l               public.cert_lessons%rowtype;
  a               public.cert_assessments%rowtype;
  chk             public.cert_assessments%rowtype;
  t_last          public.cert_attempts%rowtype;
  t_open          public.cert_attempts%rowtype;
  susp            public.cert_suspensions%rowtype;
  v_done          timestamptz;
  v_passed        boolean;
  v_state         text;
  v_locked        text;
  v_assigned      text;
  v_check         jsonb;
  v_lessons       jsonb := '[]'::jsonb;
  v_assessments   jsonb := '[]'::jsonb;
  req_lessons     integer := 0;
  done_lessons    integer := 0;
  req_checks      integer := 0;
  passed_checks   integer := 0;
  pub_lessons     integer := 0;
  pub_done        integer := 0;
  pub_checks      integer := 0;
  pub_passed      integer := 0;
  req_exams       integer := 0;
  passed_exams    integer := 0;
  has_final       boolean := false;
  prev_ok         boolean := true;
  failed_pending  boolean := false;
  lessons_ready   boolean;
  pub_ready       boolean;
  others_passed   boolean;
  any_activity    boolean;
  v_complete      boolean;
  awaiting        text[] := '{}';
  awaiting_exams  text[] := '{}';
  exam_blockers   text[] := '{}';
  blockers        text[] := '{}';
  v_status        public.cert_status;
  v_certified_at  timestamptz;
begin
  select * into c from public.cert_categories where id = p_category;
  if c.id is null then
    raise exception 'That category doesn''t exist.' using errcode = 'P0002';
  end if;

  -- Lessons, in order. Each published, required lesson (and its knowledge check) unlocks the next.
  for l in
    select * from public.cert_lessons where category_id = p_category and not retired order by sort_order
  loop
    select max(p.completed_at) into v_done
      from public.cert_lesson_progress p
     where p.user_id = p_user and p.lesson_id = l.id and p.cycle = c.cycle and p.reset_at is null;

    select g.reason into v_assigned
      from public.cert_assignments g
     where g.user_id = p_user and g.lesson_id = l.id and g.cycle = c.cycle and g.completed_at is null
     order by g.assigned_at desc
     limit 1;

    select * into chk from public.cert_assessments x where x.lesson_id = l.id and not x.retired limit 1;
    v_check := null;
    v_passed := true;
    if chk.id is not null then
      v_passed := public.cert_passed(p_user, chk.id, c.cycle);
      t_last := public.cert_last_attempt(p_user, chk.id, c.cycle);
      t_open := public.cert_open_attempt(p_user, chk.id, c.cycle);
      v_state := case
        when chk.content_status = 'awaiting_content' or l.content_status = 'awaiting_content' then 'awaiting_content'
        when v_passed then 'passed'
        when v_done is null then 'locked'
        when t_last.id is not null and not t_last.passed and t_last.reviewed_at is null then 'review_required'
        when t_last.id is not null and not t_last.passed then 'retake_available'
        else 'available'
      end;
      if chk.required and l.required then
        req_checks := req_checks + 1;
        if v_passed then
          passed_checks := passed_checks + 1;
        elsif t_last.id is not null and not t_last.passed then
          failed_pending := true;
        end if;
        if chk.content_status = 'published' and l.content_status = 'published' then
          pub_checks := pub_checks + 1;
          if v_passed then
            pub_passed := pub_passed + 1;
          end if;
        end if;
      end if;
      v_check := jsonb_build_object(
        'id', chk.id, 'title', chk.title, 'kind', chk.kind, 'state', v_state, 'required', chk.required,
        'pass_percent', chk.pass_percent, 'question_count', chk.question_count,
        'best_score', public.cert_best_score(p_user, chk.id, c.cycle),
        'last_score', t_last.score_percent, 'last_attempt_id', t_last.id, 'open_attempt_id', t_open.id,
        'locked_reason', case when v_state = 'locked' then 'Finish the lesson first.' end);
      if not chk.required then
        v_passed := true;
      end if;
    end if;

    v_state := case
      when l.content_status = 'awaiting_content' then 'awaiting_content'
      when v_done is not null then 'completed'
      when prev_ok then 'available'
      else 'locked'
    end;

    if l.required then
      req_lessons := req_lessons + 1;
      if v_done is not null then
        done_lessons := done_lessons + 1;
      end if;
      if l.content_status = 'awaiting_content' then
        awaiting := awaiting || l.title;
      else
        -- Lessons waiting on store content don't hold up the lessons after them.
        prev_ok := prev_ok and v_done is not null and v_passed;
        pub_lessons := pub_lessons + 1;
        if v_done is not null then
          pub_done := pub_done + 1;
        end if;
      end if;
    end if;

    v_lessons := v_lessons || jsonb_build_array(jsonb_build_object(
      'id', l.id, 'title', l.title, 'summary', l.summary, 'minutes', l.minutes, 'sort_order', l.sort_order,
      'required', l.required, 'content_status', l.content_status, 'awaiting_note', l.awaiting_note,
      'state', v_state, 'completed_at', v_done, 'assigned_reason', v_assigned, 'check', v_check));
  end loop;

  -- Every required lesson, including any still waiting on store content. The final exam needs this.
  lessons_ready := done_lessons = req_lessons and passed_checks = req_checks;
  -- Every lesson that can be taken today. The other category exams need this.
  pub_ready := pub_done = pub_lessons and pub_passed = pub_checks;

  select coalesce(bool_and(public.cert_passed(p_user, x.id, c.cycle)), true) into others_passed
    from public.cert_assessments x
   where x.category_id = p_category and not x.retired and x.required and x.kind not in ('lesson_check', 'final');

  select coalesce(array_agg(x.title order by x.sort_order), '{}') into awaiting_exams
    from public.cert_assessments x
   where x.category_id = p_category and not x.retired and x.required and x.kind <> 'lesson_check'
     and x.content_status = 'awaiting_content';

  -- Category exams, then the final exam.
  for a in
    select * from public.cert_assessments x
     where x.category_id = p_category and not x.retired and x.kind <> 'lesson_check'
     order by x.sort_order
  loop
    v_passed := public.cert_passed(p_user, a.id, c.cycle);
    t_last := public.cert_last_attempt(p_user, a.id, c.cycle);
    t_open := public.cert_open_attempt(p_user, a.id, c.cycle);

    select g.reason into v_assigned
      from public.cert_assignments g
     where g.user_id = p_user and g.assessment_id = a.id and g.cycle = c.cycle and g.completed_at is null
     order by g.assigned_at desc
     limit 1;

    v_locked := case
      when a.kind = 'final' and cardinality(awaiting || awaiting_exams) > 0 then
        format('Waiting on store content from your manager: %s.', array_to_string(awaiting || awaiting_exams, ', '))
      when not pub_ready then 'Finish every lesson and pass its knowledge check first.'
      when a.kind = 'final' and not lessons_ready then 'Finish every lesson and pass its knowledge check first.'
      when a.kind = 'final' and not others_passed then 'Pass every other exam in this category first.'
    end;
    v_state := case
      when a.content_status = 'awaiting_content' then 'awaiting_content'
      when v_passed then 'passed'
      when v_locked is not null then 'locked'
      when t_last.id is not null and not t_last.passed and t_last.reviewed_at is null then 'review_required'
      when t_last.id is not null and not t_last.passed then 'retake_available'
      else 'available'
    end;

    if a.required then
      req_exams := req_exams + 1;
      if a.kind = 'final' then
        has_final := true;
      end if;
      if v_passed then
        passed_exams := passed_exams + 1;
      else
        if t_last.id is not null and not t_last.passed then
          failed_pending := true;
        end if;
        if a.content_status = 'published' then
          exam_blockers := exam_blockers || format('Pass the %s (%s%% or higher).', a.title, a.pass_percent);
        end if;
      end if;
    end if;

    v_assessments := v_assessments || jsonb_build_array(jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', a.title, 'description', a.description,
      'pass_percent', a.pass_percent, 'question_count', a.question_count, 'required', a.required,
      'content_status', a.content_status, 'awaiting_note', a.awaiting_note, 'state', v_state,
      'locked_reason', case when v_state = 'locked' then v_locked end,
      'best_score', public.cert_best_score(p_user, a.id, c.cycle),
      'last_score', t_last.score_percent, 'last_passed', t_last.passed, 'last_attempt_id', t_last.id,
      'open_attempt_id', t_open.id, 'assigned_reason', v_assigned,
      'attempts', (select count(*) from public.cert_attempts t
                    where t.user_id = p_user and t.assessment_id = a.id and t.cycle = c.cycle
                      and t.submitted_at is not null and t.abandoned_at is null)));
  end loop;

  select * into susp from public.cert_suspensions s
   where s.user_id = p_user and s.category_id = p_category and s.lifted_at is null
   order by s.suspended_at desc
   limit 1;

  any_activity :=
    exists (select 1 from public.cert_lesson_progress p
              join public.cert_lessons x on x.id = p.lesson_id
             where p.user_id = p_user and x.category_id = p_category and p.cycle = c.cycle)
    or exists (select 1 from public.cert_attempts t
                where t.user_id = p_user and t.category_id = p_category and t.cycle = c.cycle and t.abandoned_at is null);

  v_complete := c.published and req_lessons > 0 and has_final and lessons_ready and passed_exams = req_exams;

  v_status := case
    when not c.published then 'locked'
    when susp.id is not null then 'suspended'
    when v_complete then 'certified'
    when not any_activity then 'locked'
    when failed_pending then 'failed'
    when pub_ready then 'exam_required'
    else 'in_progress'
  end;

  -- Plain-language reasons the employee isn't authorized yet.
  if not c.published then
    blockers := blockers || 'Training for this category hasn''t been published yet.'::text;
  else
    if susp.id is not null then
      blockers := blockers || format('Your manager suspended your authorization on %s: %s',
                                     public.cert_date(susp.suspended_at), susp.reason);
    end if;
    if not v_complete then
      if c.cycle > 1 and exists (
        select 1 from public.cert_events e
         where e.user_id = p_user and e.category_id = p_category and e.event = 'certified' and e.cycle < c.cycle
      ) then
        blockers := blockers || format('Retraining required since %s: %s',
                                       public.cert_date(c.cycle_started_at), coalesce(c.cycle_reason, 'training updated'));
      end if;
      if not any_activity then
        blockers := blockers || 'You haven''t started this training yet.'::text;
      end if;
      if done_lessons < req_lessons then
        blockers := blockers || format('Finish the lessons: %s of %s done.', done_lessons, req_lessons);
      end if;
      if passed_checks < req_checks then
        blockers := blockers || format('Pass the lesson knowledge checks: %s of %s passed.', passed_checks, req_checks);
      end if;
      blockers := blockers || exam_blockers;
      if cardinality(awaiting || awaiting_exams) > 0 then
        blockers := blockers || format('Waiting on store content from your manager: %s.',
                                       array_to_string(awaiting || awaiting_exams, ', '));
      end if;
      if not has_final then
        blockers := blockers || 'This category doesn''t have a final exam yet.'::text;
      end if;
    end if;
  end if;

  if v_complete then
    select max(e.created_at) into v_certified_at
      from public.cert_events e
     where e.user_id = p_user and e.category_id = p_category and e.cycle = c.cycle and e.event = 'certified';
  end if;

  return jsonb_build_object(
    'category', jsonb_build_object(
      'id', c.id, 'name', c.name, 'description', c.description, 'published', c.published,
      'sort_order', c.sort_order, 'cycle', c.cycle, 'cycle_started_at', c.cycle_started_at,
      'cycle_reason', c.cycle_reason),
    'status', v_status,
    'authorized', v_status = 'certified',
    'complete', v_complete,
    'certified_at', v_certified_at,
    'suspension', case when susp.id is not null
                       then jsonb_build_object('reason', susp.reason, 'suspended_at', susp.suspended_at) end,
    'counts', jsonb_build_object(
      'lessons_done', done_lessons, 'lessons_total', req_lessons,
      'checks_passed', passed_checks, 'checks_total', req_checks,
      'exams_passed', passed_exams, 'exams_total', req_exams),
    'blockers', to_jsonb(blockers),
    'lessons', v_lessons,
    'assessments', v_assessments);
end;
$$;

-- Records certification and loss of authorization in the employee's history after any change.
create or replace function public.cert_after_change(
  p_user uuid, p_category text, p_before jsonb, p_actor uuid, p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_after  jsonb := public.cert_evaluate(p_user, p_category);
  v_cycle  integer := (v_after -> 'category' ->> 'cycle')::integer;
begin
  if coalesce((v_after ->> 'complete')::boolean, false) and not coalesce((p_before ->> 'complete')::boolean, false) then
    insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
    values (p_user, p_category, v_cycle, 'certified', '{}'::jsonb, p_actor);
    v_after := public.cert_evaluate(p_user, p_category);
  end if;
  if (p_before ->> 'status') = 'certified' and (v_after ->> 'status') <> 'certified' then
    insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
    values (p_user, p_category, v_cycle, 'authorization_removed',
            jsonb_build_object('status', v_after ->> 'status', 'note', p_note), p_actor);
  end if;
  return v_after;
end;
$$;

-- What an employee sees while taking an attempt: questions and their own saved answers, never the key.
create or replace function public.cert_attempt_payload(p_attempt uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'attempt_id', t.id,
    'started_at', t.started_at,
    'submitted_at', t.submitted_at,
    'assessment', jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', a.title, 'description', a.description,
      'pass_percent', t.pass_percent, 'question_count', cardinality(t.question_ids),
      'category_id', a.category_id, 'lesson_id', a.lesson_id),
    'questions', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', q.id,
               'prompt', q.prompt,
               'options', (select jsonb_agg(jsonb_build_object('id', o ->> 'id', 'text', o ->> 'text') order by oo.ord)
                             from jsonb_array_elements_text(t.option_orders -> (q.id::text)) with ordinality oo (opt_id, ord)
                             join jsonb_array_elements(q.options) o on o ->> 'id' = oo.opt_id))
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_questions q on q.id = u.qid),
    'answers', (
      select coalesce(jsonb_object_agg(aa.question_id::text, aa.chosen_option), '{}'::jsonb)
        from public.cert_attempt_answers aa where aa.attempt_id = t.id))
  from public.cert_attempts t
  join public.cert_assessments a on a.id = t.assessment_id
  where t.id = p_attempt;
$$;

-- ---------------------------------------------------------------------------
-- Employee functions
-- ---------------------------------------------------------------------------
create or replace function public.cert_my_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user  uuid := public.cert_require_employee();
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

create or replace function public.cert_my_category(p_category text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user     uuid := public.cert_require_employee();
  e          jsonb := public.cert_evaluate(v_user, p_category);
  v_cycle    integer := (e -> 'category' ->> 'cycle')::integer;
  v_failed   jsonb;
  v_history  jsonb;
begin
  -- Missed questions from the latest failed attempt of each assessment not yet passed (once reviewed).
  select coalesce(jsonb_agg(jsonb_build_object(
           'assessment_title', a.title, 'attempt_id', lt.id, 'submitted_at', lt.submitted_at,
           'prompt', q.prompt,
           'your_answer', (select o ->> 'text' from jsonb_array_elements(q.options) o where o ->> 'id' = aa.chosen_option),
           'explanation', q.explanation)
         order by a.sort_order, q.key), '[]'::jsonb)
    into v_failed
    from (select distinct on (t.assessment_id) t.*
            from public.cert_attempts t
           where t.user_id = v_user and t.category_id = p_category and t.cycle = v_cycle
             and t.submitted_at is not null and t.invalidated_at is null and t.abandoned_at is null
           order by t.assessment_id, t.submitted_at desc) lt
    join public.cert_assessments a on a.id = lt.assessment_id
    join public.cert_attempt_answers aa on aa.attempt_id = lt.id and aa.is_correct = false
    join public.cert_questions q on q.id = aa.question_id
   where not lt.passed and lt.reviewed_at is not null;

  select coalesce(jsonb_agg(jsonb_build_object(
           'event', ev.event, 'detail', ev.detail, 'cycle', ev.cycle, 'created_at', ev.created_at)
         order by ev.created_at desc, ev.id desc), '[]'::jsonb)
    into v_history
    from (select * from public.cert_events
           where user_id = v_user and category_id = p_category
           order by created_at desc, id desc
           limit 100) ev;

  return e || jsonb_build_object('failed_questions', v_failed, 'history', v_history);
end;
$$;

create or replace function public.cert_get_lesson(p_lesson uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user     uuid := auth.uid();
  v_admin    boolean := public.is_admin();
  l          public.cert_lessons%rowtype;
  c          public.cert_categories%rowtype;
  e          jsonb;
  v_item     jsonb;
  v_pos      bigint;
  v_total    integer;
  v_prev     text;
  v_next     text;
begin
  if not v_admin then
    v_user := public.cert_require_employee();
  end if;

  select * into l from public.cert_lessons where id = p_lesson and not retired;
  if l.id is null then
    raise exception 'That lesson doesn''t exist.' using errcode = 'P0002';
  end if;
  select * into c from public.cert_categories where id = l.category_id;
  if not c.published and not v_admin then
    raise exception 'This training hasn''t been published yet.' using errcode = 'P0001';
  end if;

  if v_admin then
    -- The administrator can read any lesson as a preview. No progress is recorded.
    e := jsonb_build_object('lessons', (
      select jsonb_agg(jsonb_build_object('id', y.id, 'state', 'preview') order by y.sort_order)
        from public.cert_lessons y where y.category_id = l.category_id and not y.retired));
  else
    e := public.cert_evaluate(v_user, l.category_id);
  end if;

  select x.value, x.ordinality into v_item, v_pos
    from jsonb_array_elements(e -> 'lessons') with ordinality x
   where x.value ->> 'id' = l.id::text;

  v_total := jsonb_array_length(e -> 'lessons');
  v_prev := case when v_pos > 1 then e -> 'lessons' -> (v_pos - 2)::integer ->> 'id' end;
  v_next := case when v_pos < v_total then e -> 'lessons' -> v_pos::integer ->> 'id' end;

  return jsonb_build_object(
    'lesson', jsonb_build_object(
      'id', l.id, 'title', l.title, 'summary', l.summary, 'minutes', l.minutes, 'topics', to_jsonb(l.topics),
      'content_status', l.content_status, 'awaiting_note', l.awaiting_note,
      -- A locked lesson's text stays hidden until the earlier lessons are done.
      'body', case when v_admin or (v_item ->> 'state') in ('available', 'completed') then l.body end),
    'category', jsonb_build_object('id', c.id, 'name', c.name),
    'state', v_item ->> 'state',
    'completed_at', v_item -> 'completed_at',
    'assigned_reason', v_item -> 'assigned_reason',
    'check', v_item -> 'check',
    'position', v_pos,
    'total', v_total,
    'prev_id', v_prev,
    'next_id', v_next,
    'preview', v_admin);
end;
$$;

create or replace function public.cert_complete_lesson(p_lesson uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user    uuid := public.cert_require_employee();
  l         public.cert_lessons%rowtype;
  c         public.cert_categories%rowtype;
  v_before  jsonb;
  v_after   jsonb;
  v_item    jsonb;
begin
  select * into l from public.cert_lessons where id = p_lesson and not retired;
  if l.id is null then
    raise exception 'That lesson doesn''t exist.' using errcode = 'P0002';
  end if;
  select * into c from public.cert_categories where id = l.category_id for update;
  if not c.published then
    raise exception 'This training hasn''t been published yet.' using errcode = 'P0001';
  end if;

  v_before := public.cert_evaluate(v_user, l.category_id);
  select x.value into v_item from jsonb_array_elements(v_before -> 'lessons') x where x.value ->> 'id' = l.id::text;

  case v_item ->> 'state'
    when 'completed' then
      return jsonb_build_object('ok', true, 'already', true, 'status', v_before ->> 'status');
    when 'awaiting_content' then
      raise exception 'This lesson is waiting on store content from your manager.' using errcode = 'P0001';
    when 'locked' then
      raise exception 'Finish the earlier lessons and their knowledge checks first.' using errcode = 'P0001';
    else
      null;
  end case;

  insert into public.cert_lesson_progress (user_id, lesson_id, cycle)
  values (v_user, l.id, c.cycle)
  on conflict (user_id, lesson_id, cycle) where reset_at is null do nothing;

  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (v_user, l.category_id, c.cycle, 'lesson_completed',
          jsonb_build_object('lesson_id', l.id, 'title', l.title), v_user);

  -- A reassigned lesson without a required knowledge check is done once it's finished again.
  if not exists (select 1 from public.cert_assessments x where x.lesson_id = l.id and not x.retired and x.required) then
    update public.cert_assignments set completed_at = now()
     where user_id = v_user and lesson_id = l.id and cycle = c.cycle and completed_at is null;
  end if;

  v_after := public.cert_after_change(v_user, l.category_id, v_before, v_user);
  return jsonb_build_object('ok', true, 'already', false, 'status', v_after ->> 'status');
end;
$$;

create or replace function public.cert_start_attempt(p_assessment uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user    uuid := public.cert_require_employee();
  a         public.cert_assessments%rowtype;
  c         public.cert_categories%rowtype;
  e         jsonb;
  v_item    jsonb;
  t         public.cert_attempts%rowtype;
  v_qids    uuid[];
  v_orders  jsonb;
  v_id      uuid;
begin
  select * into a from public.cert_assessments where id = p_assessment and not retired;
  if a.id is null then
    raise exception 'That assessment doesn''t exist.' using errcode = 'P0002';
  end if;
  select * into c from public.cert_categories where id = a.category_id;
  if not c.published then
    raise exception 'This training hasn''t been published yet.' using errcode = 'P0001';
  end if;

  -- An open attempt is always resumed, so nobody can redraw questions by starting over.
  t := public.cert_open_attempt(v_user, a.id, c.cycle);
  if t.id is not null then
    return public.cert_attempt_payload(t.id);
  end if;

  e := public.cert_evaluate(v_user, a.category_id);
  if a.kind = 'lesson_check' then
    select x.value -> 'check' into v_item from jsonb_array_elements(e -> 'lessons') x
     where x.value -> 'check' ->> 'id' = a.id::text;
  else
    select x.value into v_item from jsonb_array_elements(e -> 'assessments') x where x.value ->> 'id' = a.id::text;
  end if;

  case v_item ->> 'state'
    when 'passed' then
      raise exception 'You''ve already passed this. If your manager wants you to take it again, they''ll assign a retake.'
        using errcode = 'P0001';
    when 'locked' then
      raise exception '%', coalesce(v_item ->> 'locked_reason', 'This isn''t unlocked yet.') using errcode = 'P0001';
    when 'awaiting_content' then
      raise exception 'This assessment is waiting on store content from your manager.' using errcode = 'P0001';
    when 'review_required' then
      raise exception 'Review the questions you missed before you retake this.' using errcode = 'P0001';
    else
      null;
  end case;

  select array_agg(s.id) into v_qids
    from (select q.id from public.cert_questions q
           where q.active
             and (q.assessment_id = a.id
                  or (a.draws_from_category and q.assessment_id in (
                        select x.id from public.cert_assessments x
                         where x.category_id = a.category_id and not x.retired and x.content_status = 'published')))
           order by random()
           limit a.question_count) s;

  if coalesce(cardinality(v_qids), 0) < a.question_count then
    raise exception 'This assessment doesn''t have enough questions yet. Let your manager know.' using errcode = 'P0001';
  end if;

  select jsonb_object_agg(q.id::text, (select jsonb_agg(o ->> 'id' order by random()) from jsonb_array_elements(q.options) o))
    into v_orders
    from public.cert_questions q
   where q.id = any (v_qids);

  insert into public.cert_attempts (user_id, assessment_id, category_id, cycle, question_ids, option_orders, pass_percent)
  values (v_user, a.id, a.category_id, c.cycle, v_qids, v_orders, a.pass_percent)
  on conflict (user_id, assessment_id) where submitted_at is null and abandoned_at is null do nothing
  returning id into v_id;

  if v_id is null then
    v_id := (public.cert_open_attempt(v_user, a.id, c.cycle)).id;
  end if;
  return public.cert_attempt_payload(v_id);
end;
$$;

create or replace function public.cert_save_answer(p_attempt uuid, p_question uuid, p_option text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := public.cert_require_employee();
  t       public.cert_attempts%rowtype;
begin
  select * into t from public.cert_attempts where id = p_attempt;
  if t.id is null or t.user_id <> v_user then
    raise exception 'That attempt doesn''t exist.' using errcode = 'P0002';
  end if;
  if t.submitted_at is not null then
    raise exception 'This attempt was already submitted.' using errcode = 'P0001';
  end if;
  if t.abandoned_at is not null then
    raise exception 'This attempt was closed because the training changed. Start it again.' using errcode = 'P0001';
  end if;
  if not (p_question = any (t.question_ids)) then
    raise exception 'That question isn''t part of this attempt.' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from public.cert_questions q, jsonb_array_elements(q.options) o
     where q.id = p_question and o ->> 'id' = p_option
  ) then
    raise exception 'That answer isn''t one of the options.' using errcode = 'P0001';
  end if;

  insert into public.cert_attempt_answers (attempt_id, question_id, chosen_option)
  values (t.id, p_question, p_option)
  on conflict (attempt_id, question_id) do update set chosen_option = excluded.chosen_option, answered_at = now();

  return jsonb_build_object('saved', true);
end;
$$;

create or replace function public.cert_submit_attempt(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user      uuid := public.cert_require_employee();
  t           public.cert_attempts%rowtype;
  a           public.cert_assessments%rowtype;
  c           public.cert_categories%rowtype;
  v_answered  integer;
  v_total     integer;
  v_correct   integer;
  v_score     integer;
  v_pass      boolean;
  v_before    jsonb;
  v_after     jsonb;
begin
  select * into t from public.cert_attempts where id = p_attempt for update;
  if t.id is null or t.user_id <> v_user then
    raise exception 'That attempt doesn''t exist.' using errcode = 'P0002';
  end if;
  if t.submitted_at is not null then
    raise exception 'This attempt was already submitted.' using errcode = 'P0001';
  end if;
  if t.abandoned_at is not null then
    raise exception 'This attempt was closed because the training changed. Start it again.' using errcode = 'P0001';
  end if;

  select * into a from public.cert_assessments where id = t.assessment_id;
  select * into c from public.cert_categories where id = t.category_id;
  if c.cycle <> t.cycle then
    update public.cert_attempts set abandoned_at = now() where id = t.id;
    raise exception 'This attempt was closed because the training changed. Start it again.' using errcode = 'P0001';
  end if;

  v_total := cardinality(t.question_ids);
  select count(*) into v_answered
    from public.cert_attempt_answers aa
   where aa.attempt_id = t.id and aa.question_id = any (t.question_ids);
  if v_answered < v_total then
    raise exception 'Answer every question before submitting (% of % answered).', v_answered, v_total
      using errcode = 'P0001';
  end if;

  v_before := public.cert_evaluate(v_user, t.category_id);

  update public.cert_attempt_answers aa
     set is_correct = (aa.chosen_option = q.correct_option)
    from public.cert_questions q
   where aa.attempt_id = t.id and q.id = aa.question_id;

  select count(*) filter (where aa.is_correct) into v_correct
    from public.cert_attempt_answers aa
   where aa.attempt_id = t.id and aa.question_id = any (t.question_ids);

  v_score := floor(v_correct * 100.0 / v_total);
  -- Integer comparison, so 89.6% never rounds up to a 90% pass.
  v_pass := v_correct * 100 >= t.pass_percent * v_total;

  -- clock_timestamp(), not now(): "latest attempt" ordering must hold even within one transaction.
  update public.cert_attempts
     set submitted_at = clock_timestamp(), correct_count = v_correct, total_count = v_total,
         score_percent = v_score, passed = v_pass,
         reviewed_at = case when v_correct = v_total then clock_timestamp() end
   where id = t.id;

  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (v_user, t.category_id, t.cycle, case when v_pass then 'assessment_passed' else 'assessment_failed' end,
          jsonb_build_object('assessment_id', a.id, 'title', a.title, 'kind', a.kind, 'score', v_score,
                             'pass_percent', t.pass_percent, 'attempt_id', t.id),
          v_user);

  if v_pass then
    update public.cert_assignments g set completed_at = now()
     where g.user_id = v_user and g.cycle = t.cycle and g.completed_at is null
       and (g.assessment_id = a.id
            or (a.kind = 'lesson_check' and g.lesson_id = a.lesson_id and exists (
                  select 1 from public.cert_lesson_progress p
                   where p.user_id = v_user and p.lesson_id = a.lesson_id and p.cycle = t.cycle and p.reset_at is null)));
  end if;

  v_after := public.cert_after_change(v_user, t.category_id, v_before, v_user);

  return jsonb_build_object(
    'attempt_id', t.id, 'score', v_score, 'passed', v_pass, 'correct', v_correct, 'total', v_total,
    'missed', v_total - v_correct, 'pass_percent', t.pass_percent,
    'assessment', jsonb_build_object('id', a.id, 'title', a.title, 'kind', a.kind, 'lesson_id', a.lesson_id),
    'category_id', t.category_id,
    'status', v_after ->> 'status',
    'newly_certified', coalesce((v_after ->> 'complete')::boolean, false)
                       and not coalesce((v_before ->> 'complete')::boolean, false));
end;
$$;

-- Shows the employee what they missed (with the explanation, not the answer key) and unlocks a retake.
create or replace function public.cert_review_attempt(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := public.cert_require_employee();
  t       public.cert_attempts%rowtype;
  a       public.cert_assessments%rowtype;
begin
  select * into t from public.cert_attempts where id = p_attempt;
  if t.id is null or t.user_id <> v_user then
    raise exception 'That attempt doesn''t exist.' using errcode = 'P0002';
  end if;
  if t.submitted_at is null then
    raise exception 'Submit the attempt first.' using errcode = 'P0001';
  end if;
  select * into a from public.cert_assessments where id = t.assessment_id;

  update public.cert_attempts set reviewed_at = coalesce(reviewed_at, now()) where id = t.id;

  return jsonb_build_object(
    'attempt_id', t.id, 'submitted_at', t.submitted_at, 'score', t.score_percent, 'passed', t.passed,
    'correct', t.correct_count, 'total', t.total_count, 'pass_percent', t.pass_percent,
    'invalidated', t.invalidated_at is not null,
    'assessment', jsonb_build_object('id', a.id, 'title', a.title, 'kind', a.kind,
                                     'category_id', a.category_id, 'lesson_id', a.lesson_id),
    'missed', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'question_id', q.id, 'prompt', q.prompt,
               'your_answer', (select o ->> 'text' from jsonb_array_elements(q.options) o where o ->> 'id' = aa.chosen_option),
               'explanation', q.explanation)
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_attempt_answers aa on aa.attempt_id = t.id and aa.question_id = u.qid
        join public.cert_questions q on q.id = u.qid
       where aa.is_correct = false));
end;
$$;

-- ---------------------------------------------------------------------------
-- Administrator functions
-- ---------------------------------------------------------------------------
create or replace function public.admin_cert_matrix()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  p         record;
  c         record;
  e         jsonb;
  v_cells   jsonb;
  v_people  jsonb := '[]'::jsonb;
begin
  for p in
    select pr.id, pr.full_name, pr.email, pr.status from public.profiles pr
     where pr.role = 'employee'
     order by pr.status, lower(coalesce(nullif(pr.full_name, ''), pr.email))
  loop
    v_cells := '{}'::jsonb;
    for c in select id from public.cert_categories order by sort_order loop
      e := public.cert_evaluate(p.id, c.id);
      v_cells := v_cells || jsonb_build_object(c.id, jsonb_build_object(
        'status', e -> 'status', 'authorized', e -> 'authorized', 'certified_at', e -> 'certified_at',
        'counts', e -> 'counts'));
    end loop;
    v_people := v_people || jsonb_build_array(jsonb_build_object(
      'id', p.id, 'full_name', p.full_name, 'email', p.email, 'account_status', p.status, 'cells', v_cells));
  end loop;

  return jsonb_build_object(
    'categories', (select coalesce(jsonb_agg(jsonb_build_object(
                     'id', x.id, 'name', x.name, 'description', x.description, 'published', x.published,
                     'cycle', x.cycle, 'cycle_started_at', x.cycle_started_at, 'cycle_reason', x.cycle_reason,
                     'lessons', (select count(*) from public.cert_lessons y where y.category_id = x.id and not y.retired),
                     'awaiting', (select count(*) from public.cert_lessons y
                                   where y.category_id = x.id and not y.retired and y.content_status = 'awaiting_content')
                                 + (select count(*) from public.cert_assessments y
                                     where y.category_id = x.id and not y.retired and y.content_status = 'awaiting_content'))
                   order by x.sort_order), '[]'::jsonb)
                     from public.cert_categories x),
    'employees', v_people);
end;
$$;

create or replace function public.admin_cert_employee(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_admin  public.profiles := public.cert_require_admin();
  v_emp    public.profiles := public.cert_require_employee_target(p_user);
  c        record;
  e        jsonb;
  v_cats   jsonb := '[]'::jsonb;
begin
  for c in select id from public.cert_categories order by sort_order loop
    e := public.cert_evaluate(p_user, c.id);
    e := e || jsonb_build_object(
      'attempts', (select coalesce(jsonb_agg(jsonb_build_object(
                     'id', t.id, 'assessment_id', t.assessment_id, 'title', a.title, 'kind', a.kind, 'cycle', t.cycle,
                     'started_at', t.started_at, 'submitted_at', t.submitted_at, 'score', t.score_percent,
                     'passed', t.passed, 'correct', t.correct_count, 'total', t.total_count,
                     'pass_percent', t.pass_percent, 'reviewed_at', t.reviewed_at,
                     'invalidated_at', t.invalidated_at, 'invalidated_reason', t.invalidated_reason,
                     'abandoned_at', t.abandoned_at)
                   order by coalesce(t.submitted_at, t.started_at) desc), '[]'::jsonb)
                     from public.cert_attempts t join public.cert_assessments a on a.id = t.assessment_id
                    where t.user_id = p_user and t.category_id = c.id),
      'suspensions', (select coalesce(jsonb_agg(jsonb_build_object(
                        'reason', s.reason, 'suspended_at', s.suspended_at, 'lifted_at', s.lifted_at,
                        'lift_reason', s.lift_reason)
                      order by s.suspended_at desc), '[]'::jsonb)
                        from public.cert_suspensions s where s.user_id = p_user and s.category_id = c.id),
      'assignments', (select coalesce(jsonb_agg(jsonb_build_object(
                        'kind', g.kind, 'reason', g.reason, 'assigned_at', g.assigned_at, 'completed_at', g.completed_at,
                        'cycle', g.cycle,
                        'title', coalesce((select y.title from public.cert_lessons y where y.id = g.lesson_id),
                                          (select y.title from public.cert_assessments y where y.id = g.assessment_id)))
                      order by g.assigned_at desc), '[]'::jsonb)
                        from public.cert_assignments g where g.user_id = p_user and g.category_id = c.id));
    v_cats := v_cats || jsonb_build_array(e);
  end loop;

  return jsonb_build_object(
    'employee', jsonb_build_object('id', v_emp.id, 'full_name', v_emp.full_name, 'email', v_emp.email,
                                   'status', v_emp.status, 'created_at', v_emp.created_at),
    'categories', v_cats,
    'history', (select coalesce(jsonb_agg(jsonb_build_object(
                  'event', ev.event, 'category_id', ev.category_id, 'cycle', ev.cycle, 'detail', ev.detail,
                  'created_at', ev.created_at, 'by_admin', ev.actor_id is distinct from ev.user_id)
                order by ev.created_at desc, ev.id desc), '[]'::jsonb)
                  from (select * from public.cert_events where user_id = p_user
                         order by created_at desc, id desc limit 300) ev));
end;
$$;

-- Full answer review for the administrator, including the correct answers.
create or replace function public.admin_cert_attempt(p_attempt uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_admin  public.profiles := public.cert_require_admin();
  t        public.cert_attempts%rowtype;
  a        public.cert_assessments%rowtype;
  p        public.profiles%rowtype;
begin
  select * into t from public.cert_attempts where id = p_attempt;
  if t.id is null then
    raise exception 'That attempt doesn''t exist.' using errcode = 'P0002';
  end if;
  select * into a from public.cert_assessments where id = t.assessment_id;
  select * into p from public.profiles where id = t.user_id;

  return jsonb_build_object(
    'attempt', jsonb_build_object(
      'id', t.id, 'cycle', t.cycle, 'started_at', t.started_at, 'submitted_at', t.submitted_at,
      'score', t.score_percent, 'passed', t.passed, 'correct', t.correct_count, 'total', t.total_count,
      'pass_percent', t.pass_percent, 'reviewed_at', t.reviewed_at, 'invalidated_at', t.invalidated_at,
      'invalidated_reason', t.invalidated_reason, 'abandoned_at', t.abandoned_at),
    'assessment', jsonb_build_object('id', a.id, 'title', a.title, 'kind', a.kind, 'category_id', a.category_id),
    'employee', jsonb_build_object('id', p.id, 'full_name', p.full_name, 'email', p.email),
    'questions', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', q.id, 'prompt', q.prompt, 'options', q.options, 'correct_option', q.correct_option,
               'chosen_option', aa.chosen_option, 'is_correct', aa.is_correct, 'explanation', q.explanation)
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_questions q on q.id = u.qid
        left join public.cert_attempt_answers aa on aa.attempt_id = t.id and aa.question_id = u.qid));
end;
$$;

create or replace function public.admin_cert_assign_training(p_user uuid, p_lessons uuid[], p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  v_reason  text := public.cert_require_reason(p_reason);
  v_emp     public.profiles := public.cert_require_employee_target(p_user);
  v_cat     text;
  c         public.cert_categories%rowtype;
  l         public.cert_lessons%rowtype;
  v_titles  text[] := '{}';
  v_before  jsonb;
begin
  if coalesce(cardinality(p_lessons), 0) = 0 then
    raise exception 'Pick at least one lesson.' using errcode = '22023';
  end if;
  if (select count(distinct x.category_id) from public.cert_lessons x where x.id = any (p_lessons)) <> 1
     or (select count(*) from public.cert_lessons x
          where x.id = any (p_lessons) and not x.retired and x.content_status = 'published')
        <> cardinality(array(select distinct unnest(p_lessons))) then
    raise exception 'Pick published lessons from a single category.' using errcode = '22023';
  end if;

  select x.category_id into v_cat from public.cert_lessons x where x.id = p_lessons[1];
  select * into c from public.cert_categories where id = v_cat for update;
  v_before := public.cert_evaluate(p_user, v_cat);

  for l in select * from public.cert_lessons x where x.id = any (p_lessons) order by x.sort_order loop
    update public.cert_lesson_progress
       set reset_at = now(), reset_reason = v_reason
     where user_id = p_user and lesson_id = l.id and cycle = c.cycle and reset_at is null;
    -- Earlier attempts at the lesson's check (passed or failed) are superseded and kept as history.
    update public.cert_attempts
       set invalidated_at = now(), invalidated_reason = 'Lesson assigned again: ' || v_reason, invalidated_by = v_admin.id
     where user_id = p_user and cycle = c.cycle and submitted_at is not null and invalidated_at is null
       and assessment_id in (select x.id from public.cert_assessments x where x.lesson_id = l.id);
    insert into public.cert_assignments (user_id, category_id, cycle, kind, lesson_id, reason, assigned_by)
    values (p_user, v_cat, c.cycle, 'lesson', l.id, v_reason, v_admin.id);
    v_titles := v_titles || l.title;
  end loop;

  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (p_user, v_cat, c.cycle, 'training_assigned',
          jsonb_build_object('lessons', to_jsonb(v_titles), 'reason', v_reason), v_admin.id);
  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'cert.training_assigned', 'profile', p_user::text, v_emp.email,
          jsonb_build_object('category', c.name, 'lessons', to_jsonb(v_titles), 'reason', v_reason));

  return public.cert_after_change(p_user, v_cat, v_before, v_admin.id, 'Training assigned: ' || v_reason);
end;
$$;

create or replace function public.admin_cert_require_retake(p_user uuid, p_assessment uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  v_reason  text := public.cert_require_reason(p_reason);
  v_emp     public.profiles := public.cert_require_employee_target(p_user);
  a         public.cert_assessments%rowtype;
  c         public.cert_categories%rowtype;
  v_before  jsonb;
begin
  select * into a from public.cert_assessments where id = p_assessment and not retired;
  if a.id is null then
    raise exception 'That assessment doesn''t exist.' using errcode = 'P0002';
  end if;
  select * into c from public.cert_categories where id = a.category_id for update;
  if not public.cert_passed(p_user, a.id, c.cycle) then
    raise exception 'They haven''t passed this yet, so there''s nothing to retake.' using errcode = 'P0001';
  end if;
  v_before := public.cert_evaluate(p_user, a.category_id);

  -- Every earlier attempt (passed or failed) is superseded and kept as history; the next one starts fresh.
  update public.cert_attempts
     set invalidated_at = now(), invalidated_reason = 'Retake required: ' || v_reason, invalidated_by = v_admin.id
   where user_id = p_user and assessment_id = a.id and cycle = c.cycle and submitted_at is not null
     and invalidated_at is null;

  insert into public.cert_assignments (user_id, category_id, cycle, kind, assessment_id, reason, assigned_by)
  values (p_user, a.category_id, c.cycle, 'retake', a.id, v_reason, v_admin.id);
  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (p_user, a.category_id, c.cycle, 'retake_required',
          jsonb_build_object('assessment_id', a.id, 'title', a.title, 'reason', v_reason), v_admin.id);
  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'cert.retake_required', 'profile', p_user::text, v_emp.email,
          jsonb_build_object('category', c.name, 'assessment', a.title, 'reason', v_reason));

  return public.cert_after_change(p_user, a.category_id, v_before, v_admin.id, 'Retake required: ' || v_reason);
end;
$$;

create or replace function public.admin_cert_suspend(p_user uuid, p_category text, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  v_reason  text := public.cert_require_reason(p_reason);
  v_emp     public.profiles := public.cert_require_employee_target(p_user);
  c         public.cert_categories%rowtype;
  v_before  jsonb;
begin
  select * into c from public.cert_categories where id = p_category for update;
  if c.id is null then
    raise exception 'That category doesn''t exist.' using errcode = 'P0002';
  end if;
  v_before := public.cert_evaluate(p_user, p_category);

  begin
    insert into public.cert_suspensions (user_id, category_id, reason, suspended_by)
    values (p_user, p_category, v_reason, v_admin.id);
  exception when unique_violation then
    raise exception 'This category is already suspended for them.' using errcode = 'P0001';
  end;

  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (p_user, p_category, c.cycle, 'suspended', jsonb_build_object('reason', v_reason), v_admin.id);
  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'cert.suspended', 'profile', p_user::text, v_emp.email,
          jsonb_build_object('category', c.name, 'reason', v_reason));

  return public.cert_after_change(p_user, p_category, v_before, v_admin.id, 'Suspended: ' || v_reason);
end;
$$;

create or replace function public.admin_cert_reinstate(p_user uuid, p_category text, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  v_reason  text := public.cert_require_reason(p_reason);
  v_emp     public.profiles := public.cert_require_employee_target(p_user);
  c         public.cert_categories%rowtype;
  v_before  jsonb;
begin
  select * into c from public.cert_categories where id = p_category for update;
  if c.id is null then
    raise exception 'That category doesn''t exist.' using errcode = 'P0002';
  end if;
  v_before := public.cert_evaluate(p_user, p_category);

  update public.cert_suspensions
     set lifted_at = now(), lifted_by = v_admin.id, lift_reason = v_reason
   where user_id = p_user and category_id = p_category and lifted_at is null;
  if not found then
    raise exception 'This category isn''t suspended for them.' using errcode = 'P0001';
  end if;

  insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
  values (p_user, p_category, c.cycle, 'reinstated', jsonb_build_object('reason', v_reason), v_admin.id);
  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'cert.reinstated', 'profile', p_user::text, v_emp.email,
          jsonb_build_object('category', c.name, 'reason', v_reason));

  return public.cert_after_change(p_user, p_category, v_before, v_admin.id);
end;
$$;

-- Starts a new training cycle for a category: everyone must complete it again. History is kept.
create or replace function public.admin_cert_require_retraining(p_category text, p_kind text, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin   public.profiles := public.cert_require_admin();
  v_reason  text := public.cert_require_reason(p_reason);
  v_label   text;
  c         public.cert_categories%rowtype;
  p         record;
  v_before  jsonb := '{}'::jsonb;
  v_count   integer := 0;
begin
  v_label := case p_kind
    when 'product_changes' then 'Product category changes'
    when 'new_collections' then 'New manufacturer collections'
    when 'financing_terms' then 'Financing terms changed'
    when 'protection_plan_terms' then 'Protection plan terms changed'
    when 'sales_policies' then 'New company sales policies'
    when 'other' then 'Training updated'
  end;
  if v_label is null then
    raise exception 'Pick why retraining is needed.' using errcode = '22023';
  end if;

  select * into c from public.cert_categories where id = p_category for update;
  if c.id is null then
    raise exception 'That category doesn''t exist.' using errcode = 'P0002';
  end if;

  for p in select id from public.profiles where role = 'employee' loop
    v_before := v_before || jsonb_build_object(p.id::text, public.cert_evaluate(p.id, p_category));
  end loop;

  update public.cert_categories
     set cycle = cycle + 1, cycle_started_at = now(), cycle_reason = v_label || ': ' || v_reason
   where id = p_category
  returning * into c;
  update public.cert_attempts set abandoned_at = now()
   where category_id = p_category and submitted_at is null and abandoned_at is null;

  for p in select id from public.profiles where role = 'employee' loop
    if (v_before -> p.id::text ->> 'status') <> 'locked' or exists (
      select 1 from public.cert_events e where e.user_id = p.id and e.category_id = p_category
    ) then
      insert into public.cert_events (user_id, category_id, cycle, event, detail, actor_id)
      values (p.id, p_category, c.cycle, 'retraining_required',
              jsonb_build_object('reason', c.cycle_reason, 'previous_cycle', c.cycle - 1), v_admin.id);
      perform public.cert_after_change(p.id, p_category, v_before -> p.id::text, v_admin.id, c.cycle_reason);
      v_count := v_count + 1;
    end if;
  end loop;

  insert into public.admin_activity_log (actor_id, actor_email, action, target_type, target_id, target_label, details)
  values (v_admin.id, v_admin.email, 'cert.retraining_required', 'category', c.id, c.name,
          jsonb_build_object('reason', c.cycle_reason, 'cycle', c.cycle, 'employees_affected', v_count));

  return jsonb_build_object('category', c.id, 'cycle', c.cycle, 'employees_affected', v_count);
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  -- Internal: never callable from the browser.
  foreach f in array array[
    'cert_require_employee()', 'cert_require_admin()', 'cert_require_reason(text)',
    'cert_require_employee_target(uuid)', 'cert_passed(uuid, uuid, integer)',
    'cert_last_attempt(uuid, uuid, integer)', 'cert_open_attempt(uuid, uuid, integer)',
    'cert_best_score(uuid, uuid, integer)', 'cert_bank_size(uuid)', 'cert_date(timestamptz)',
    'cert_evaluate(uuid, text)', 'cert_after_change(uuid, text, jsonb, uuid, text)', 'cert_attempt_payload(uuid)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;

  -- Signed-in API. Each function checks the caller itself (active employee or the administrator).
  foreach f in array array[
    'cert_my_overview()', 'cert_my_category(text)', 'cert_get_lesson(uuid)', 'cert_complete_lesson(uuid)',
    'cert_start_attempt(uuid)', 'cert_save_answer(uuid, uuid, text)', 'cert_submit_attempt(uuid)',
    'cert_review_attempt(uuid)', 'admin_cert_matrix()', 'admin_cert_employee(uuid)', 'admin_cert_attempt(uuid)',
    'admin_cert_assign_training(uuid, uuid[], text)', 'admin_cert_require_retake(uuid, uuid, text)',
    'admin_cert_suspend(uuid, text, text)', 'admin_cert_reinstate(uuid, text, text)',
    'admin_cert_require_retraining(text, text, text)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

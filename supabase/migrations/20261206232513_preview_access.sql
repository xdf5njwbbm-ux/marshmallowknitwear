-- Preview access: lets a chosen account (for example the store's test employee) open every lesson, knowledge
-- check and exam in any order, to review the training the way an employee sees it. It only unlocks. It never
-- marks anything complete or passed, so certification still needs every lesson, check and exam really done.
-- No API or browser call can grant it; the database owner adds or removes accounts:
--   insert into public.cert_preview_access (user_id, note) values ('<profile id>', 'Test account');
--   delete from public.cert_preview_access where user_id = '<profile id>';

create table public.cert_preview_access (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  note        text not null default '',
  granted_at  timestamptz not null default now()
);
comment on table public.cert_preview_access is
  'Accounts that can open all training in any order for review. Unlocks only; never passes or certifies.';
alter table public.cert_preview_access enable row level security;
revoke all on table public.cert_preview_access from anon, authenticated;

-- The status engine, unchanged except for preview access (marked below).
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
  v_preview       boolean;
begin
  select * into c from public.cert_categories where id = p_category;
  if c.id is null then
    raise exception 'That category doesn''t exist.' using errcode = 'P0002';
  end if;
  -- Preview access opens every lesson, check and exam in any order. It never passes anything.
  v_preview := exists (select 1 from public.cert_preview_access pa where pa.user_id = p_user);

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
        when v_done is null and not v_preview then 'locked'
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
      when prev_ok or v_preview then 'available'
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
      when v_preview then null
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
    'preview_access', v_preview,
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

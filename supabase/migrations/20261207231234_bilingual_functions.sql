-- English / Español, part 2: the certification functions return Spanish to Spanish readers (see the part 1 notes).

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
      'id', l.id, 'title', public.tr('lesson', l.key, 'title', l.title), 'summary', public.tr('lesson', l.key, 'summary', l.summary),
      'minutes', l.minutes, 'topics', public.tr_list('lesson', l.key, 'topics', l.topics),
      'content_status', l.content_status, 'awaiting_note', l.awaiting_note,
      -- A locked lesson's text stays hidden until the earlier lessons are done.
      'body', case when v_admin or (v_item ->> 'state') in ('available', 'completed') then public.tr('lesson', l.key, 'body', l.body) end,
      -- For a Spanish reader: whether this lesson has an up-to-date translation (null in English).
      'translation', public.tr_status('lesson', l.key)),
    'category', jsonb_build_object('id', c.id, 'name', public.tr('category', c.id, 'name', c.name)),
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
      'id', a.id, 'kind', a.kind, 'title', public.tr('assessment', a.key, 'title', a.title),
      'description', public.tr('assessment', a.key, 'description', a.description),
      'pass_percent', t.pass_percent, 'question_count', cardinality(t.question_ids),
      'category_id', a.category_id, 'lesson_id', a.lesson_id),
    'questions', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', q.id,
               'prompt', public.tr('question', q.key, 'prompt', q.prompt),
               'options', (select jsonb_agg(jsonb_build_object('id', o ->> 'id', 'text', o ->> 'text') order by oo.ord)
                             from jsonb_array_elements_text(t.option_orders -> (q.id::text)) with ordinality oo (opt_id, ord)
                             join jsonb_array_elements(public.tr_options(q.key, q.options)) o on o ->> 'id' = oo.opt_id))
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_questions q on q.id = u.qid),
    -- For a Spanish reader: 'missing' if any question here isn't translated yet (null in English).
    'translation', (
      select case when public.viewer_language() = 'en' then null
                  when bool_and(public.tr_status('question', q.key) = 'ok') then 'ok' else 'missing' end
        from unnest(t.question_ids) u (qid) join public.cert_questions q on q.id = u.qid),
    'answers', (
      select coalesce(jsonb_object_agg(aa.question_id::text, aa.chosen_option), '{}'::jsonb)
        from public.cert_attempt_answers aa where aa.attempt_id = t.id))
  from public.cert_attempts t
  join public.cert_assessments a on a.id = t.assessment_id
  where t.id = p_attempt;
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
           'assessment_title', public.tr('assessment', a.key, 'title', a.title), 'attempt_id', lt.id, 'submitted_at', lt.submitted_at,
           'prompt', public.tr('question', q.key, 'prompt', q.prompt),
           'your_answer', (select o ->> 'text' from jsonb_array_elements(public.tr_options(q.key, q.options)) o where o ->> 'id' = aa.chosen_option),
           'explanation', public.tr('question', q.key, 'explanation', q.explanation))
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
           'event', ev.event, 'detail', public.cert_event_detail(ev.detail), 'cycle', ev.cycle, 'created_at', ev.created_at)
         order by ev.created_at desc, ev.id desc), '[]'::jsonb)
    into v_history
    from (select * from public.cert_events
           where user_id = v_user and category_id = p_category
           order by created_at desc, id desc
           limit 100) ev;

  return e || jsonb_build_object('failed_questions', v_failed, 'history', v_history);
end;
$$;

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
    'assessment', jsonb_build_object('id', a.id, 'title', public.tr('assessment', a.key, 'title', a.title), 'kind', a.kind,
                                     'category_id', a.category_id, 'lesson_id', a.lesson_id),
    'missed', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'question_id', q.id, 'prompt', public.tr('question', q.key, 'prompt', q.prompt),
               'your_answer', (select o ->> 'text' from jsonb_array_elements(public.tr_options(q.key, q.options)) o where o ->> 'id' = aa.chosen_option),
               'explanation', public.tr('question', q.key, 'explanation', q.explanation))
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_attempt_answers aa on aa.attempt_id = t.id and aa.question_id = u.qid
        join public.cert_questions q on q.id = u.qid
       where aa.is_correct = false));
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
    'assessment', jsonb_build_object('id', a.id, 'title', public.tr('assessment', a.key, 'title', a.title), 'kind', a.kind, 'lesson_id', a.lesson_id),
    'category_id', t.category_id,
    'status', v_after ->> 'status',
    'newly_certified', coalesce((v_after ->> 'complete')::boolean, false)
                       and not coalesce((v_before ->> 'complete')::boolean, false));
end;
$$;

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
    'assessment', jsonb_build_object('id', a.id, 'title', public.tr('assessment', a.key, 'title', a.title), 'kind', a.kind, 'category_id', a.category_id),
    'employee', jsonb_build_object('id', p.id, 'full_name', p.full_name, 'email', p.email),
    'questions', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', q.id, 'prompt', public.tr('question', q.key, 'prompt', q.prompt), 'options', public.tr_options(q.key, q.options), 'correct_option', q.correct_option,
               'chosen_option', aa.chosen_option, 'is_correct', aa.is_correct, 'explanation', public.tr('question', q.key, 'explanation', q.explanation))
             order by u.ord), '[]'::jsonb)
        from unnest(t.question_ids) with ordinality u (qid, ord)
        join public.cert_questions q on q.id = u.qid
        left join public.cert_attempt_answers aa on aa.attempt_id = t.id and aa.question_id = u.qid));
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
                     'id', t.id, 'assessment_id', t.assessment_id, 'title', public.tr('assessment', a.key, 'title', a.title), 'kind', a.kind, 'cycle', t.cycle,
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
                        'title', coalesce((select public.tr('lesson', y.key, 'title', y.title) from public.cert_lessons y where y.id = g.lesson_id),
                                          (select public.tr('assessment', y.key, 'title', y.title) from public.cert_assessments y where y.id = g.assessment_id)))
                      order by g.assigned_at desc), '[]'::jsonb)
                        from public.cert_assignments g where g.user_id = p_user and g.category_id = c.id));
    v_cats := v_cats || jsonb_build_array(e);
  end loop;

  return jsonb_build_object(
    'employee', jsonb_build_object('id', v_emp.id, 'full_name', v_emp.full_name, 'email', v_emp.email,
                                   'status', v_emp.status, 'created_at', v_emp.created_at),
    'categories', v_cats,
    'history', (select coalesce(jsonb_agg(jsonb_build_object(
                  'event', ev.event, 'category_id', ev.category_id, 'cycle', ev.cycle, 'detail', public.cert_event_detail(ev.detail),
                  'created_at', ev.created_at, 'by_admin', ev.actor_id is distinct from ev.user_id)
                order by ev.created_at desc, ev.id desc), '[]'::jsonb)
                  from (select * from public.cert_events where user_id = p_user
                         order by created_at desc, id desc limit 300) ev));
end;
$$;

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
                     'id', x.id, 'name', public.tr('category', x.id, 'name', x.name), 'description', public.tr('category', x.id, 'description', x.description), 'published', x.published,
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


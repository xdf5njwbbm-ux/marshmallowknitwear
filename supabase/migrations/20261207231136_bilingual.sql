-- English / Español. Each person picks a language, saved on their own profile. Spanish training content lives
-- in content_translations (generated from content/translations/es/ by scripts/build-cert-content.mjs) and the
-- certification functions return it to Spanish readers. A translation is only served while the English it was
-- made from is unchanged (checked per field with md5); otherwise the English shows and the gap is listed for
-- the administrator (admin_translation_gaps).

alter table public.profiles add column if not exists language text not null default 'en'
  check (language in ('en', 'es'));

-- Only ever changes the caller's own row, so one person's choice can't change anyone else's.
create or replace function public.set_my_language(p_language text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Please sign in again.' using errcode = '42501';
  end if;
  if p_language is null or p_language not in ('en', 'es') then
    raise exception 'That language isn''t available.' using errcode = '22023';
  end if;
  update public.profiles set language = p_language where id = auth.uid();
  return p_language;
end;
$$;

create table if not exists public.content_translations (
  kind        text not null check (kind in ('category', 'lesson', 'assessment', 'question')),
  key         text not null,
  locale      text not null check (locale in ('es')),
  -- The translated fields, e.g. {"title": ..., "body": ...} or {"prompt": ..., "options": [...], "explanation": ...}.
  -- Options are listed in the English order (a, b, c ...).
  fields      jsonb not null,
  -- md5 of each English field the translation was made from, with the same field names.
  sources     jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (kind, key, locale)
);
alter table public.content_translations enable row level security;
revoke all on table public.content_translations from anon, authenticated;

-- The reader's language: their saved preference, or English when signed out.
create or replace function public.viewer_language()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.language from public.profiles p where p.id = auth.uid()), 'en');
$$;

-- A server message in the reader's language.
create or replace function public.msg(p_en text, p_es text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.viewer_language() = 'es' then p_es else p_en end;
$$;

-- The md5 the translation tools record for a list or an option set: the items joined by newlines.
create or replace function public.tr_md5_list(p_items text[])
returns text
language sql
immutable
set search_path = ''
as $$
  select md5(array_to_string(p_items, E'\n'));
$$;

-- One text field in the reader's language, falling back to the English when there's no current translation.
create or replace function public.tr(p_kind text, p_key text, p_field text, p_text text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select t.fields ->> p_field
      from public.content_translations t
     where t.kind = p_kind and t.key = p_key and t.locale = public.viewer_language()
       and t.sources ->> p_field = md5(coalesce(p_text, ''))), p_text);
$$;

create or replace function public.tr_list(p_kind text, p_key text, p_field text, p_items text[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select t.fields -> p_field
      from public.content_translations t
     where t.kind = p_kind and t.key = p_key and t.locale = public.viewer_language()
       and t.sources ->> p_field = public.tr_md5_list(p_items)), to_jsonb(p_items));
$$;

-- A question's options with the text in the reader's language. Option ids (and so the answer key) never change.
create or replace function public.tr_options(p_key text, p_options jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with tr as (
    select t.fields -> 'options' as texts
      from public.content_translations t
     where t.kind = 'question' and t.key = p_key and t.locale = public.viewer_language()
       and t.sources ->> 'options' = public.tr_md5_list(array(
             select o ->> 'text' from jsonb_array_elements(p_options) o order by o ->> 'id')))
  select coalesce((
    select jsonb_agg(jsonb_set(o, '{text}', coalesce(tr.texts -> (ascii(o ->> 'id') - 97), o -> 'text')) order by ord)
      from tr, jsonb_array_elements(p_options) with ordinality x (o, ord)), p_options);
$$;

-- For a Spanish reader: 'ok' when every field of the row has a current translation, otherwise 'missing'.
-- null for English readers.
create or replace function public.tr_status(p_kind text, p_key text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.viewer_language() = 'en' then
    return null;
  end if;
  return case when public.tr_gap_status(p_kind, p_key) = 'ok' then 'ok' else 'missing' end;
end;
$$;

-- A history entry with the lesson or exam title in the reader's language (entries store the English title).
create or replace function public.cert_event_detail(p_detail jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when public.viewer_language() = 'en' or p_detail ->> 'title' is null then p_detail
    when p_detail ? 'lesson_id' then p_detail || coalesce((
      select jsonb_build_object('title', public.tr('lesson', l.key, 'title', l.title))
        from public.cert_lessons l where l.id::text = p_detail ->> 'lesson_id'), '{}'::jsonb)
    when p_detail ? 'assessment_id' then p_detail || coalesce((
      select jsonb_build_object('title', public.tr('assessment', a.key, 'title', a.title))
        from public.cert_assessments a where a.id::text = p_detail ->> 'assessment_id'), '{}'::jsonb)
    else p_detail end;
$$;

-- Everything employees can see that has no current Spanish translation, for the administrator to review.
create or replace function public.admin_translation_gaps()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rows jsonb;
begin
  perform public.cert_require_admin();
  with items as (
    select 'category'::text as kind, c.id as key, c.id as category_id, c.name as label, 0 as ord, c.sort_order as cat_ord
      from public.cert_categories c where c.published
    union all
    select 'lesson', l.key, l.category_id, l.title, l.sort_order, c.sort_order
      from public.cert_lessons l join public.cert_categories c on c.id = l.category_id
     where c.published and not l.retired and l.content_status = 'published'
    union all
    select 'assessment', a.key, a.category_id, a.title, a.sort_order, c.sort_order
      from public.cert_assessments a join public.cert_categories c on c.id = a.category_id
     where c.published and not a.retired and a.content_status = 'published'
    union all
    select 'question', q.key, a.category_id, q.prompt, a.sort_order, c.sort_order
      from public.cert_questions q join public.cert_assessments a on a.id = q.assessment_id
      join public.cert_categories c on c.id = a.category_id
     where c.published and not a.retired and q.active
  ), checked as (
    select i.*, (select x.key is not null from public.content_translations x
                  where x.kind = i.kind and x.key = i.key and x.locale = 'es') as has_row,
           public.tr_gap_status(i.kind, i.key) as status
      from items i
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'kind', kind, 'key', key, 'category_id', category_id, 'label', left(regexp_replace(label, '\[\[[^]]*\]\]', '', 'g'), 160),
           'status', case when has_row then 'out_of_date' else 'missing' end)
           order by cat_ord, ord, key), '[]'::jsonb)
    into v_rows
    from checked where status <> 'ok';
  return jsonb_build_object(
    'locale', 'es',
    'checked', (select count(*) from public.cert_lessons l join public.cert_categories c on c.id = l.category_id
                 where c.published and not l.retired and l.content_status = 'published'),
    'gaps', v_rows);
end;
$$;

-- tr_status for a Spanish reader, whatever the caller's own language (used by the gap report).
create or replace function public.tr_gap_status(p_kind text, p_key text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  t  public.content_translations%rowtype;
  ok boolean;
begin
  select * into t from public.content_translations x where x.kind = p_kind and x.key = p_key and x.locale = 'es';
  if t.key is null then
    return 'missing';
  end if;
  ok := case p_kind
    when 'lesson' then (select t.sources ->> 'title' = md5(l.title) and t.sources ->> 'summary' = md5(l.summary)
                               and t.sources ->> 'body' = md5(l.body) and t.sources ->> 'topics' = public.tr_md5_list(l.topics)
                          from public.cert_lessons l where l.key = p_key)
    when 'question' then (select t.sources ->> 'prompt' = md5(q.prompt) and t.sources ->> 'explanation' = md5(q.explanation)
                                 and t.sources ->> 'options' = public.tr_md5_list(array(
                                       select o ->> 'text' from jsonb_array_elements(q.options) o order by o ->> 'id'))
                            from public.cert_questions q where q.key = p_key)
    when 'assessment' then (select t.sources ->> 'title' = md5(a.title) and t.sources ->> 'description' = md5(a.description)
                              from public.cert_assessments a where a.key = p_key)
    when 'category' then (select t.sources ->> 'name' = md5(c.name) and t.sources ->> 'description' = md5(c.description)
                            from public.cert_categories c where c.id = p_key)
  end;
  return case when coalesce(ok, false) then 'ok' else 'out_of_date' end;
end;
$$;

create or replace function public.cert_date(p_ts timestamptz)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.viewer_language() = 'es'
              then extract(day from p_ts at time zone 'America/New_York')::int || ' de '
                   || (array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre',
                             'noviembre','diciembre'])[extract(month from p_ts at time zone 'America/New_York')::int]
                   || ' de ' || extract(year from p_ts at time zone 'America/New_York')::int
              else to_char(p_ts at time zone 'America/New_York', 'Mon FMDD, YYYY') end;
$$;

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
        'id', chk.id, 'title', public.tr('assessment', chk.key, 'title', chk.title), 'kind', chk.kind, 'state', v_state, 'required', chk.required,
        'pass_percent', chk.pass_percent, 'question_count', chk.question_count,
        'best_score', public.cert_best_score(p_user, chk.id, c.cycle),
        'last_score', t_last.score_percent, 'last_attempt_id', t_last.id, 'open_attempt_id', t_open.id,
        'locked_reason', case when v_state = 'locked' then public.msg('Finish the lesson first.', 'Primero termina la lección.') end);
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
        awaiting := awaiting || public.tr('lesson', l.key, 'title', l.title);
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
      'id', l.id, 'title', public.tr('lesson', l.key, 'title', l.title), 'summary', public.tr('lesson', l.key, 'summary', l.summary),
      'minutes', l.minutes, 'sort_order', l.sort_order,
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

  select coalesce(array_agg(public.tr('assessment', x.key, 'title', x.title) order by x.sort_order), '{}') into awaiting_exams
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
        format(public.msg('Waiting on store content from your manager: %s.', 'Esperando contenido de la tienda de parte de tu gerente: %s.'),
               array_to_string(awaiting || awaiting_exams, ', '))
      when v_preview then null
      when not pub_ready then public.msg('Finish every lesson and pass its knowledge check first.',
                                         'Primero termina cada lección y aprueba su evaluación de conocimientos.')
      when a.kind = 'final' and not lessons_ready then public.msg('Finish every lesson and pass its knowledge check first.',
                                         'Primero termina cada lección y aprueba su evaluación de conocimientos.')
      when a.kind = 'final' and not others_passed then public.msg('Pass every other exam in this category first.',
                                         'Primero aprueba los demás exámenes de esta categoría.')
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
          exam_blockers := exam_blockers || format(public.msg('Pass the %s (%s%% or higher).', 'Aprueba «%s» con %s%% o más.'),
                                                    public.tr('assessment', a.key, 'title', a.title), a.pass_percent);
        end if;
      end if;
    end if;

    v_assessments := v_assessments || jsonb_build_array(jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', public.tr('assessment', a.key, 'title', a.title),
      'description', public.tr('assessment', a.key, 'description', a.description),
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
    blockers := blockers || public.msg('Training for this category hasn''t been published yet.',
                                        'La capacitación de esta categoría todavía no se ha publicado.');
  else
    if susp.id is not null then
      blockers := blockers || format(public.msg('Your manager suspended your authorization on %s: %s',
                                                 'Tu gerente suspendió tu autorización el %s: %s'),
                                     public.cert_date(susp.suspended_at), susp.reason);
    end if;
    if not v_complete then
      if c.cycle > 1 and exists (
        select 1 from public.cert_events e
         where e.user_id = p_user and e.category_id = p_category and e.event = 'certified' and e.cycle < c.cycle
      ) then
        blockers := blockers || format(public.msg('Retraining required since %s: %s', 'Se requiere volver a capacitarse desde el %s: %s'),
                                       public.cert_date(c.cycle_started_at),
                                       coalesce(c.cycle_reason, public.msg('training updated', 'la capacitación se actualizó')));
      end if;
      if not any_activity then
        blockers := blockers || public.msg('You haven''t started this training yet.', 'Todavía no has empezado esta capacitación.');
      end if;
      if done_lessons < req_lessons then
        blockers := blockers || format(public.msg('Finish the lessons: %s of %s done.', 'Termina las lecciones: %s de %s completadas.'),
                                       done_lessons, req_lessons);
      end if;
      if passed_checks < req_checks then
        blockers := blockers || format(public.msg('Pass the lesson knowledge checks: %s of %s passed.',
                                                 'Aprueba las evaluaciones de las lecciones: %s de %s aprobadas.'),
                                       passed_checks, req_checks);
      end if;
      blockers := blockers || exam_blockers;
      if cardinality(awaiting || awaiting_exams) > 0 then
        blockers := blockers || format(public.msg('Waiting on store content from your manager: %s.',
                                                 'Esperando contenido de la tienda de parte de tu gerente: %s.'),
                                       array_to_string(awaiting || awaiting_exams, ', '));
      end if;
      if not has_final then
        blockers := blockers || public.msg('This category doesn''t have a final exam yet.', 'Esta categoría todavía no tiene examen final.');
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
      'id', c.id, 'name', public.tr('category', c.id, 'name', c.name),
      'description', public.tr('category', c.id, 'description', c.description), 'published', c.published,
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

-- Browser access: set_my_language and the administrator's gap report. Everything else is internal.
do $$
declare
  f text;
begin
  foreach f in array array['viewer_language()', 'msg(text, text)', 'tr_md5_list(text[])', 'tr(text, text, text, text)',
                           'tr_list(text, text, text, text[])', 'tr_options(text, jsonb)', 'tr_status(text, text)',
                           'tr_gap_status(text, text)', 'cert_event_detail(jsonb)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
revoke all on function public.set_my_language(text) from public, anon;
grant execute on function public.set_my_language(text) to authenticated;
revoke all on function public.admin_translation_gaps() from public, anon;
grant execute on function public.admin_translation_gaps() to authenticated;

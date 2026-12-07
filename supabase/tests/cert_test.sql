-- Certification tests. Run with supabase/tests/run.sh, after security_test.sql (reuses its fixtures:
-- owner@store.test is the admin, ...0002 is an active employee, ...0003 is deactivated, ...0004 has no profile).
\set ON_ERROR_STOP on
set client_min_messages = notice;

\set admin_claims '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}'
\set emp_claims '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}'
\set gone_claims '{"sub":"00000000-0000-0000-0000-000000000003","role":"authenticated"}'
\set stray_claims '{"sub":"00000000-0000-0000-0000-000000000004","role":"authenticated"}'
\set emp '00000000-0000-0000-0000-000000000002'

-- Takes an assessment as the current caller, answering every question with the same option.
create function tests.take(p_assessment uuid, p_option text) returns jsonb language plpgsql as $$
declare
  v jsonb := public.cert_start_attempt(p_assessment);
  q jsonb;
begin
  for q in select * from jsonb_array_elements(v -> 'questions') loop
    perform public.cert_save_answer((v ->> 'attempt_id')::uuid, (q ->> 'id')::uuid, p_option);
  end loop;
  return public.cert_submit_attempt((v ->> 'attempt_id')::uuid);
end $$;

create function tests.my(p_category text) returns jsonb language sql as $$
  select public.cert_my_category(p_category)
$$;

create function tests.lesson(p_category text, p_title text) returns jsonb language sql as $$
  select x from jsonb_array_elements(public.cert_my_category(p_category) -> 'lessons') x where x ->> 'title' = p_title
$$;

grant execute on all functions in schema tests to anon, authenticated, service_role;

-- ---------------------------------------------------------------- fixtures (as the database owner)
-- Training is locked until onboarding is done (see onboarding_test.sql); this employee has finished it.
insert into public.employee_introductions
  (user_id, about_me, hobbies, days_off, passions, fun_fact, looking_forward, welcome_seen_at, completed_at)
values (:'emp', 'a', 'b', 'c', 'd', 'e', 'f', now(), now());
insert into public.cert_categories (id, name, sort_order, published) values ('testcat', 'Test category', 99, true);
insert into public.cert_lessons (key, category_id, title, body, sort_order) values
  ('t.l1', 'testcat', 'Lesson one', 'Body one', 10),
  ('t.l2', 'testcat', 'Lesson two', 'Body two', 20);
insert into public.cert_assessments
  (key, category_id, lesson_id, kind, title, pass_percent, question_count, sort_order, draws_from_category) values
  ('t.c1', 'testcat', (select id from public.cert_lessons where key = 't.l1'), 'lesson_check', 'Check one', 80, 2, 10, false),
  ('t.c2', 'testcat', (select id from public.cert_lessons where key = 't.l2'), 'lesson_check', 'Check two', 80, 2, 20, false),
  ('t.id', 'testcat', null, 'identification', 'Identification quiz', 85, 2, 1010, false),
  ('t.fin', 'testcat', null, 'final', 'Final exam', 90, 4, 1020, true);
insert into public.cert_questions (key, assessment_id, prompt, options, correct_option, explanation)
select v.k, (select id from public.cert_assessments where key = v.ak), 'Question ' || v.k,
       '[{"id":"a","text":"Right"},{"id":"b","text":"Wrong"},{"id":"c","text":"Also wrong"}]', 'a',
       'SECRET-EXPLANATION because a is right'
  from (values ('t.c1.q1', 't.c1'), ('t.c1.q2', 't.c1'), ('t.c2.q1', 't.c2'), ('t.c2.q2', 't.c2'),
               ('t.id.q1', 't.id'), ('t.id.q2', 't.id')) v (k, ak);

select id as l1 from public.cert_lessons where key = 't.l1' \gset
select id as l2 from public.cert_lessons where key = 't.l2' \gset
select id as c1 from public.cert_assessments where key = 't.c1' \gset
select id as c2 from public.cert_assessments where key = 't.c2' \gset
select id as ident from public.cert_assessments where key = 't.id' \gset
select id as fin from public.cert_assessments where key = 't.fin' \gset
select id as b_l1 from public.cert_lessons where key = 'bedroom.frames' \gset
select id as b_l2 from public.cert_lessons where key = 'bedroom.panel-sleigh' \gset
select id as b_c1 from public.cert_assessments where key = 'bedroom.frames.check' \gset
select id as b_ident from public.cert_assessments where key = 'bedroom.identification' \gset
select id as b_fin from public.cert_assessments where key = 'bedroom.final' \gset

-- ---------------------------------------------------------------- content
select tests.ok('bedroom content loaded: 13 lessons, none waiting on store content',
  (select count(*) from public.cert_lessons where category_id = 'bedroom' and not retired) = 13
  and (select count(*) from public.cert_lessons where category_id = 'bedroom' and content_status = 'awaiting_content') = 0);
select tests.ok('Furniture Care Protection is its own certification: five lessons and a 20-question exam at 85%',
  (select count(*) from public.cert_lessons where category_id = 'furniture_care' and not retired and content_status = 'published') = 5
  and (select public.cert_bank_size(id) >= 20 and question_count = 20 and pass_percent = 85 and kind = 'final'
         from public.cert_assessments where key = 'fcp.final')
  and not exists (select 1 from public.cert_lessons where category_id = 'bedroom' and key like 'bedroom.protection%' and not retired));
select tests.ok('every published bedroom lesson has a knowledge check with enough questions',
  not exists (select 1 from public.cert_lessons l
               where l.category_id = 'bedroom' and l.content_status = 'published' and not l.retired
                 and not exists (select 1 from public.cert_assessments a
                                  where a.lesson_id = l.id and not a.retired
                                    and public.cert_bank_size(a.id) >= a.question_count)));
select tests.ok('retired Ashley quizzes are out of the certification',
  (select bool_and(retired) from public.cert_lessons where key = 'bedroom.brands')
  and (select bool_and(retired) from public.cert_assessments where key in ('bedroom.brands.check', 'bedroom.brand-exam'))
  and not exists (select 1 from public.cert_questions q join public.cert_assessments a on a.id = q.assessment_id
                   where a.key in ('bedroom.brands.check', 'bedroom.brand-exam') and q.active));
select tests.ok('bedroom final exam can draw its 25 questions', public.cert_bank_size(:'b_fin') >= 25);
select tests.ok('bedroom, Furniture Care Protection and living room are published so far',
  (select array_agg(id order by sort_order) from public.cert_categories where published and id <> 'testcat') = array['bedroom', 'furniture_care', 'living_room']);
select tests.ok('living room content loaded: six lessons, each with a knowledge check',
  (select count(*) from public.cert_lessons where category_id = 'living_room' and not retired and content_status = 'published') = 6
  and (select count(*) from public.cert_assessments where category_id = 'living_room' and kind = 'lesson_check' and not retired) = 6);
select tests.ok('living room final exam can draw its 25 questions',
  public.cert_bank_size((select id from public.cert_assessments where key = 'living.final')) >= 25);
select tests.throws('a question''s correct answer must be one of its options',
  $$insert into public.cert_questions (key, assessment_id, prompt, options, correct_option)
    values ('t.bad', (select id from public.cert_assessments where key = 't.id'), 'Bad question',
            '[{"id":"a","text":"x"},{"id":"b","text":"y"}]', 'z')$$, '23514');
select tests.ok('there is no function that marks anyone certified',
  not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname ~ '(certify|set_cert|grant_cert|mark_cert|cert_override)'));

-- ---------------------------------------------------------------- nobody reads the tables directly
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.throws('employee cannot read categories directly', $$select * from public.cert_categories$$, '42501');
select tests.throws('employee cannot read lessons directly', $$select * from public.cert_lessons$$, '42501');
select tests.throws('employee cannot read questions or answer keys', $$select correct_option from public.cert_questions$$, '42501');
select tests.throws('employee cannot read attempts directly', $$select * from public.cert_attempts$$, '42501');
select tests.throws('employee cannot write attempts directly',
  $$update public.cert_attempts set passed = true, score_percent = 100$$, '42501');
select tests.throws('employee cannot insert lesson progress directly',
  $$insert into public.cert_lesson_progress (user_id, lesson_id, cycle) values (auth.uid(), gen_random_uuid(), 1)$$, '42501');
select tests.throws('employee cannot lift suspensions directly', $$update public.cert_suspensions set lifted_at = now()$$, '42501');
select tests.throws('employee cannot write history', $$insert into public.cert_events (user_id, category_id, cycle, event) values (auth.uid(), 'bedroom', 1, 'certified')$$, '42501');
select tests.throws('employee cannot call the status engine directly',
  $$select public.cert_evaluate('00000000-0000-0000-0000-000000000003', 'bedroom')$$, '42501');
select tests.throws('employee cannot call the answer-key payload helper', $$select public.cert_attempt_payload(gen_random_uuid())$$, '42501');
select tests.throws('employee cannot load the admin matrix', $$select public.admin_cert_matrix()$$, '42501');
select tests.throws('employee cannot load another employee''s certifications',
  $$select public.admin_cert_employee('00000000-0000-0000-0000-000000000003')$$, '42501');
select tests.throws('employee cannot suspend anyone',
  $$select public.admin_cert_suspend(auth.uid(), 'bedroom', 'trying it on myself')$$, '42501');
select tests.throws('employee cannot reinstate themselves',
  $$select public.admin_cert_reinstate(auth.uid(), 'bedroom', 'trying it on myself')$$, '42501');
select tests.throws('employee cannot require retraining',
  $$select public.admin_cert_require_retraining('bedroom', 'other', 'trying it out')$$, '42501');
rollback;

begin;
set local role anon;
select tests.throws('anon cannot load certifications', $$select public.cert_my_overview()$$, '42501');
select tests.throws('anon cannot start an attempt', $$select public.cert_start_attempt(gen_random_uuid())$$, '42501');
select tests.throws('anon cannot load the admin matrix', $$select public.admin_cert_matrix()$$, '42501');
rollback;

-- ---------------------------------------------------------------- English / Español
-- Spanish comes from content_translations, and only while the English it was translated from is unchanged.
begin;
insert into public.content_translations (kind, key, locale, fields, sources) values
  ('category', 'testcat', 'es', '{"name": "Categoría de prueba", "description": ""}',
   jsonb_build_object('name', md5('Test category'), 'description', md5(''))),
  ('lesson', 't.l1', 'es', '{"title": "Lección uno", "summary": "", "topics": [], "body": "Cuerpo uno"}',
   jsonb_build_object('title', md5('Lesson one'), 'summary', md5(''), 'topics', md5(''), 'body', md5('Body one'))),
  -- Translated from an older English title, so it must not be served.
  ('lesson', 't.l2', 'es', '{"title": "Lección dos (vieja)", "summary": "", "topics": [], "body": "Cuerpo dos"}',
   jsonb_build_object('title', md5('An older lesson two'), 'summary', md5(''), 'topics', md5(''), 'body', md5('Body two'))),
  ('question', 't.c1.q1', 'es',
   '{"prompt": "Pregunta uno", "options": ["Correcta", "Incorrecta", "También incorrecta"], "explanation": "Porque la a es correcta"}',
   jsonb_build_object('prompt', md5('Question t.c1.q1'), 'options', md5(E'Right\nWrong\nAlso wrong'),
                      'explanation', md5('SECRET-EXPLANATION because a is right')));
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('an English reader gets English even when a translation exists',
  public.cert_get_lesson(:'l1') -> 'lesson' ->> 'title' = 'Lesson one'
  and public.cert_get_lesson(:'l1') -> 'lesson' ->> 'translation' is null);
select tests.throws('only English and Spanish can be chosen', $$select public.set_my_language('fr')$$, '22023');
select tests.ok('choosing Español saves it', public.set_my_language('es') = 'es');
select tests.ok('a Spanish reader gets the Spanish lesson, marked as translated',
  public.cert_get_lesson(:'l1') -> 'lesson' ->> 'title' = 'Lección uno'
  and public.cert_get_lesson(:'l1') -> 'lesson' ->> 'body' = 'Cuerpo uno'
  and public.cert_get_lesson(:'l1') -> 'lesson' ->> 'translation' = 'ok'
  and public.cert_get_lesson(:'l1') -> 'category' ->> 'name' = 'Categoría de prueba');
select tests.ok('a translation of older English is not served: the English shows and the lesson is flagged',
  public.cert_get_lesson(:'l2') -> 'lesson' ->> 'title' = 'Lesson two'
  and public.cert_get_lesson(:'l2') -> 'lesson' ->> 'translation' = 'missing');
select tests.ok('status messages come in Spanish',
  tests.my('testcat') -> 'blockers' ->> 0 = 'Todavía no has empezado esta capacitación.'
  and tests.lesson('testcat', 'Lesson two') ->> 'title' = 'Lesson two'
  and tests.my('testcat') -> 'category' ->> 'name' = 'Categoría de prueba');
select public.cert_complete_lesson(:'l1');
select public.cert_start_attempt(:'c1') as es_attempt \gset
select tests.ok('a question is asked in Spanish, with the options translated by id',
  (select bool_or(q ->> 'prompt' = 'Pregunta uno'
                  and (select o ->> 'text' from jsonb_array_elements(q -> 'options') o where o ->> 'id' = 'a') = 'Correcta'
                  and (select o ->> 'text' from jsonb_array_elements(q -> 'options') o where o ->> 'id' = 'c') = 'También incorrecta')
     from jsonb_array_elements(:'es_attempt'::jsonb -> 'questions') q));
select tests.ok('an untranslated question shows in English and the quiz is flagged',
  (select bool_or(q ->> 'prompt' = 'Question t.c1.q2') from jsonb_array_elements(:'es_attempt'::jsonb -> 'questions') q)
  and :'es_attempt'::jsonb ->> 'translation' = 'missing');
select tests.ok('the answer key is the same in Spanish', (tests.take(:'c1', 'a') ->> 'passed')::boolean);
select tests.throws('employees cannot read the translation table', $$select * from public.content_translations$$, '42501');
select tests.throws('employees cannot change translations',
  $$update public.content_translations set fields = '{}'$$, '42501');
select tests.throws('employees cannot load the translation report', $$select public.admin_translation_gaps()$$, '42501');
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('the administrator''s report lists what isn''t translated and what is out of date',
  (select bool_or(g ->> 'key' = 't.l2' and g ->> 'status' = 'out_of_date')
          and bool_or(g ->> 'key' = 't.c1.q2' and g ->> 'status' = 'missing')
          and bool_or(g ->> 'key' = 't.l1') is not true
          and bool_or(g ->> 'key' = 't.c1.q1') is not true
          and bool_or(g ->> 'key' = 'testcat') is not true
     from jsonb_array_elements(public.admin_translation_gaps() -> 'gaps') g));
select tests.ok('every published lesson, quiz and question in the real training has a current Spanish translation',
  (select coalesce(bool_and(g ->> 'category_id' = 'testcat'), true)
     from jsonb_array_elements(public.admin_translation_gaps() -> 'gaps') g));
reset role;
select tests.ok('choosing a language changes only your own account',
  (select language from public.profiles where id = :'emp') = 'es'
  and (select language from public.profiles where id = '00000000-0000-0000-0000-000000000001') = 'en');
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('dates read in Spanish', public.cert_date('2026-12-07 17:00+00') = '7 de diciembre de 2026');
rollback;
begin;
set local role anon;
select tests.throws('signed-out visitors cannot set a language', $$select public.set_my_language('es')$$, '42501');
rollback;

begin;
set local role authenticated;
select set_config('request.jwt.claims', :'gone_claims', true);
select tests.throws('a deactivated employee cannot load training', $$select public.cert_my_overview()$$, '42501');
select set_config('request.jwt.claims', :'stray_claims', true);
select tests.throws('a sign-in without an academy profile cannot load training', $$select public.cert_my_overview()$$, '42501');
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.throws('the administrator cannot take employee training', $$select public.cert_my_overview()$$, '42501');
select tests.ok('the administrator can preview a lesson',
  (public.cert_get_lesson(:'b_l2') ->> 'preview')::boolean and (public.cert_get_lesson(:'b_l2') -> 'lesson' ->> 'body') is not null);
rollback;

-- ---------------------------------------------------------------- the full path, then every override
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);

select tests.ok('overview lists every category',
  jsonb_array_length(public.cert_my_overview()) = 7);
select tests.ok('a new employee is locked everywhere and authorized nowhere',
  (select bool_and(x ->> 'status' = 'locked' and not (x ->> 'authorized')::boolean)
     from jsonb_array_elements(public.cert_my_overview()) x));
select tests.ok('unpublished categories explain why they are locked',
  (select x -> 'blockers' ->> 0 from jsonb_array_elements(public.cert_my_overview()) x
    where x -> 'category' ->> 'id' = 'dining_room') like '%hasn''t been published%');

-- Prerequisites
select tests.throws('lesson two cannot be completed before lesson one', format($$select public.cert_complete_lesson(%L)$$, :'l2'), 'P0001');
select tests.ok('a locked lesson''s text stays hidden', (public.cert_get_lesson(:'l2') -> 'lesson' ->> 'body') is null);
select tests.throws('the knowledge check needs the lesson first', format($$select public.cert_start_attempt(%L)$$, :'c1'), 'P0001');
select tests.throws('category exams need every lesson first', format($$select public.cert_start_attempt(%L)$$, :'ident'), 'P0001');
select tests.throws('the final exam needs everything else first', format($$select public.cert_start_attempt(%L)$$, :'fin'), 'P0001');

select public.cert_complete_lesson(:'l1');
select tests.ok('finishing a lesson starts the training', tests.my('testcat') ->> 'status' = 'in_progress');
select tests.ok('lessons don''t authorize anything on their own', not (tests.my('testcat') ->> 'authorized')::boolean);
select tests.throws('lesson two stays locked until lesson one''s check is passed',
  format($$select public.cert_complete_lesson(%L)$$, :'l2'), 'P0001');

-- The answer key never reaches the employee
select public.cert_start_attempt(:'c1') as attempt \gset
select tests.ok('attempt questions carry no answer key or explanation',
  :'attempt'::jsonb::text not like '%correct_option%' and :'attempt'::jsonb::text not like '%SECRET-EXPLANATION%');
select tests.ok('starting again resumes the same attempt (no redrawing questions)',
  public.cert_start_attempt(:'c1') ->> 'attempt_id' = :'attempt'::jsonb ->> 'attempt_id');
select tests.throws('answers must be one of the options',
  format($$select public.cert_save_answer(%L, %L, 'z')$$, :'attempt'::jsonb ->> 'attempt_id',
         :'attempt'::jsonb -> 'questions' -> 0 ->> 'id'), 'P0001');
select tests.throws('cannot submit with unanswered questions',
  format($$select public.cert_submit_attempt(%L)$$, :'attempt'::jsonb ->> 'attempt_id'), 'P0001');

-- Fail, review, retake
select tests.ok('wrong answers fail the check', not (tests.take(:'c1', 'b') ->> 'passed')::boolean);
select tests.ok('a failed check marks the category failed', tests.my('testcat') ->> 'status' = 'failed');
select tests.throws('a retake needs the missed questions reviewed first', format($$select public.cert_start_attempt(%L)$$, :'c1'), 'P0001');
select (tests.lesson('testcat', 'Lesson one') -> 'check' ->> 'last_attempt_id') as failed_attempt \gset
select tests.ok('the review lists each missed question with its explanation and no answer key',
  jsonb_array_length(public.cert_review_attempt(:'failed_attempt') -> 'missed') = 2
  and public.cert_review_attempt(:'failed_attempt')::text like '%SECRET-EXPLANATION%'
  and public.cert_review_attempt(:'failed_attempt')::text not like '%correct_option%');
select tests.ok('reviewed misses show on the category page', jsonb_array_length(tests.my('testcat') -> 'failed_questions') = 2);
select tests.ok('the retake passes with correct answers', (tests.take(:'c1', 'a') ->> 'passed')::boolean);
select tests.throws('a passed check cannot be retaken without the administrator', format($$select public.cert_start_attempt(%L)$$, :'c1'), 'P0001');

select public.cert_complete_lesson(:'l2');
select tests.ok('lesson two''s check passes', (tests.take(:'c2', 'a') ->> 'passed')::boolean);
select tests.ok('lessons done means exams required', tests.my('testcat') ->> 'status' = 'exam_required');
select tests.throws('the final exam still waits for the other exams', format($$select public.cert_start_attempt(%L)$$, :'fin'), 'P0001');
select tests.ok('a score under the pass mark fails (integer math, no rounding up)',
  not (tests.take(:'ident', 'b') ->> 'passed')::boolean);
select public.cert_review_attempt((select x ->> 'last_attempt_id' from jsonb_array_elements(tests.my('testcat') -> 'assessments') x where x ->> 'kind' = 'identification')::uuid);
select tests.ok('the identification quiz passes', (tests.take(:'ident', 'a') ->> 'passed')::boolean);
select tests.ok('passing the final exam certifies', (tests.take(:'fin', 'a') ->> 'newly_certified')::boolean);
select tests.ok('certified and authorized, with a certification date',
  tests.my('testcat') ->> 'status' = 'certified' and (tests.my('testcat') ->> 'authorized')::boolean
  and tests.my('testcat') ->> 'certified_at' is not null);
select tests.ok('certification in one category unlocks no other',
  (select bool_and(not (x ->> 'authorized')::boolean) from jsonb_array_elements(public.cert_my_overview()) x
    where x -> 'category' ->> 'id' <> 'testcat'));
select tests.ok('the certification is in the employee''s history',
  exists (select 1 from jsonb_array_elements(tests.my('testcat') -> 'history') h where h ->> 'event' = 'certified'));

-- Administrator: visibility
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('the matrix shows the employee certified in the test category',
  (select p -> 'cells' -> 'testcat' ->> 'status' from jsonb_array_elements(public.admin_cert_matrix() -> 'employees') p
    where p ->> 'id' = :'emp') = 'certified');
select tests.ok('the matrix lists deactivated employees too',
  jsonb_array_length(public.admin_cert_matrix() -> 'employees') = 2);
select (select x ->> 'id' from jsonb_array_elements(
          (select c -> 'attempts' from jsonb_array_elements(public.admin_cert_employee(:'emp') -> 'categories') c
            where c -> 'category' ->> 'id' = 'testcat')) x
         where x ->> 'kind' = 'lesson_check' and not (x ->> 'passed')::boolean limit 1) as review_attempt \gset
select tests.ok('the administrator sees the answer key and the employee''s answers',
  (select bool_and(q ? 'correct_option' and q ->> 'chosen_option' = 'b')
     from jsonb_array_elements(public.admin_cert_attempt(:'review_attempt') -> 'questions') q));

-- Administrator: suspend and reinstate
select tests.throws('overrides need a reason', format($$select public.admin_cert_suspend(%L, 'testcat', '  ')$$, :'emp'), '22023');
select public.admin_cert_suspend(:'emp', 'testcat', 'Customer complaint under review');
select tests.throws('cannot suspend twice', format($$select public.admin_cert_suspend(%L, 'testcat', 'Again please')$$, :'emp'), 'P0001');
select tests.ok('the suspension is in the activity log with its reason',
  exists (select 1 from public.admin_activity_log where action = 'cert.suspended' and details ->> 'reason' = 'Customer complaint under review'));
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('a suspended employee is not authorized and sees why',
  tests.my('testcat') ->> 'status' = 'suspended' and not (tests.my('testcat') ->> 'authorized')::boolean
  and tests.my('testcat') -> 'blockers' ->> 0 like '%Customer complaint under review%');
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_cert_reinstate(:'emp', 'testcat', 'Complaint resolved');
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('reinstating restores the certification without a new exam',
  tests.my('testcat') ->> 'status' = 'certified'
  and (select count(*) from jsonb_array_elements(tests.my('testcat') -> 'history') h where h ->> 'event' = 'certified') = 1);

-- Administrator: require a retake
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_cert_require_retake(:'emp', :'fin', 'New financing terms on the final');
select tests.throws('nothing left to retake', format($$select public.admin_cert_require_retake(%L, %L, 'Once more')$$, :'emp', :'fin'), 'P0001');
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('a required retake removes authorization', tests.my('testcat') ->> 'status' = 'exam_required');
select tests.ok('the loss of authorization is in the history',
  exists (select 1 from jsonb_array_elements(tests.my('testcat') -> 'history') h where h ->> 'event' = 'authorization_removed'));
select tests.ok('the retake shows its reason',
  (select x ->> 'assigned_reason' from jsonb_array_elements(tests.my('testcat') -> 'assessments') x where x ->> 'kind' = 'final')
    = 'New financing terms on the final');
select tests.ok('the retake can be passed', (tests.take(:'fin', 'a') ->> 'passed')::boolean);
select tests.ok('passing the retake certifies again', tests.my('testcat') ->> 'status' = 'certified');

-- Administrator: assign training
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.throws('assigned lessons must come from one category',
  format($$select public.admin_cert_assign_training(%L, array[%L, %L]::uuid[], 'Mixed lessons')$$, :'emp', :'l1', :'b_l1'), '22023');
select public.admin_cert_assign_training(:'emp', array[:'l1']::uuid[], 'Refresher after a customer mix-up');
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('assigned training pauses authorization', tests.my('testcat') ->> 'status' = 'in_progress');
select tests.ok('the employee sees the assignment and reason',
  tests.lesson('testcat', 'Lesson one') ->> 'assigned_reason' = 'Refresher after a customer mix-up'
  and tests.lesson('testcat', 'Lesson one') ->> 'state' = 'available');
select public.cert_complete_lesson(:'l1');
select tests.ok('the reassigned lesson''s check can be passed again', (tests.take(:'c1', 'a') ->> 'passed')::boolean);
select tests.ok('redoing the lesson and its check restores the certification',
  tests.my('testcat') ->> 'status' = 'certified'
  and tests.lesson('testcat', 'Lesson one') ->> 'assigned_reason' is null);

-- Administrator: require retraining for the whole category
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.throws('retraining needs a valid reason type',
  $$select public.admin_cert_require_retraining('testcat', 'because', 'New things')$$, '22023');
select public.admin_cert_require_retraining('testcat', 'new_collections', 'Spring collections arrived');
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('retraining resets the category and explains why',
  tests.my('testcat') ->> 'status' = 'locked' and not (tests.my('testcat') ->> 'authorized')::boolean
  and (tests.my('testcat') -> 'blockers')::text like '%Retraining required%Spring collections arrived%');
select tests.ok('earlier certifications stay in the history',
  exists (select 1 from jsonb_array_elements(tests.my('testcat') -> 'history') h
           where h ->> 'event' = 'certified' and (h ->> 'cycle')::int = 1));
select tests.ok('the retraining is recorded in the history',
  exists (select 1 from jsonb_array_elements(tests.my('testcat') -> 'history') h where h ->> 'event' = 'retraining_required'));

-- Bedroom
select public.cert_complete_lesson(:'b_l1');
select tests.ok('a bedroom knowledge check draws 10 questions with 4 shuffled options each',
  jsonb_array_length(public.cert_start_attempt(:'b_c1') -> 'questions') = 10
  and (select bool_and(jsonb_array_length(q -> 'options') = 4)
         from jsonb_array_elements(public.cert_start_attempt(:'b_c1') -> 'questions') q));
select tests.ok('nothing in bedroom waits on store content',
  (tests.my('bedroom') -> 'blockers')::text not like '%Waiting on store content%');
rollback;

-- ---------------------------------------------------------------- content waiting on the store
-- A throwaway category with one lesson still waiting on store content: it blocks that lesson, the final exam
-- and certification, not the rest.
begin;
insert into public.cert_categories (id, name, sort_order, published) values ('testwait', 'Waiting category', 98, true);
insert into public.cert_lessons (key, category_id, title, body, sort_order, content_status, awaiting_note) values
  ('w.l1', 'testwait', 'Ready lesson', 'Body', 10, 'published', null),
  ('w.l2', 'testwait', 'Presenting the protection plan', '', 20, 'awaiting_content', 'Needs the store''s protection plan details.');
insert into public.cert_assessments
  (key, category_id, lesson_id, kind, title, pass_percent, question_count, sort_order, draws_from_category) values
  ('w.c1', 'testwait', (select id from public.cert_lessons where key = 'w.l1'), 'lesson_check', 'Ready check', 80, 1, 10, false),
  ('w.fin', 'testwait', null, 'final', 'Waiting final', 90, 1, 1010, true);
insert into public.cert_questions (key, assessment_id, prompt, options, correct_option, explanation)
values ('w.c1.q1', (select id from public.cert_assessments where key = 'w.c1'), 'Question w1',
        '[{"id":"a","text":"Right"},{"id":"b","text":"Wrong"}]', 'a', 'a is right');
select id as w_l1 from public.cert_lessons where key = 'w.l1' \gset
select id as w_l2 from public.cert_lessons where key = 'w.l2' \gset
select id as w_c1 from public.cert_assessments where key = 'w.c1' \gset
select id as w_fin from public.cert_assessments where key = 'w.fin' \gset
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);
select public.cert_complete_lesson(:'w_l1');
select tests.take(:'w_c1', 'a');
select tests.throws('a lesson waiting on store content cannot be completed',
  format($$select public.cert_complete_lesson(%L)$$, :'w_l2'), 'P0001');
select tests.throws('the final exam waits on store content',
  format($$select public.cert_start_attempt(%L)$$, :'w_fin'), 'P0001');
select tests.ok('the employee is told what store content is missing',
  (tests.my('testwait') -> 'blockers')::text like '%Waiting on store content%protection plan%');
rollback;

-- ---------------------------------------------------------------- preview access
-- A review account opens everything in any order but never gets anything passed for it.
begin;
insert into public.cert_preview_access (user_id, note) values (:'emp', 'Test account');
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('the employee is told preview access is on', (tests.my('testcat') ->> 'preview_access')::boolean);
select tests.ok('preview access opens lesson two before lesson one',
  tests.lesson('testcat', 'Lesson two') ->> 'state' = 'available');
select tests.ok('a later lesson''s text is readable with preview access',
  public.cert_get_lesson(:'l2') -> 'lesson' ->> 'body' = 'Body two');
select tests.ok('a knowledge check opens before its lesson is read',
  tests.lesson('testcat', 'Lesson two') -> 'check' ->> 'state' = 'available');
select tests.ok('preview access opens the category exams and the final exam',
  (select bool_and(x ->> 'state' = 'available') from jsonb_array_elements(tests.my('testcat') -> 'assessments') x));
select tests.take(:'fin', 'a');
select tests.ok('passing the final exam alone does not certify a preview account',
  tests.my('testcat') ->> 'status' <> 'certified' and not (tests.my('testcat') ->> 'authorized')::boolean);
select tests.throws('employees cannot read preview access', $$select * from public.cert_preview_access$$, '42501');
select tests.throws('employees cannot grant themselves preview access',
  format($$insert into public.cert_preview_access (user_id) values (%L)$$, :'emp'), '42501');
rollback;
select tests.ok('without preview access, lesson two stays locked',
  (select public.cert_evaluate(:'emp', 'testcat') -> 'lessons' -> 1 ->> 'state') = 'locked');

-- ---------------------------------------------------------------- history is append-only
insert into public.cert_events (user_id, category_id, cycle, event) values (:'emp', 'bedroom', 1, 'test');
select tests.throws('history rows cannot be edited, even by the owner', $$update public.cert_events set event = 'x'$$, '42501');
select tests.throws('history rows cannot be deleted, even by the owner', $$delete from public.cert_events$$, '42501');

do $$ begin raise notice 'ALL CERTIFICATION TESTS PASSED'; end $$;

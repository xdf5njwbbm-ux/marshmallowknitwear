-- Onboarding tests. Run with supabase/tests/run.sh, after security_test.sql and cert_test.sql (reuses their
-- fixtures: ...0001 is the admin, ...0002 an employee who has finished onboarding, ...0003 is deactivated,
-- ...0004 has no academy profile). Adds ...0006, a brand-new employee.
\set ON_ERROR_STOP on
set client_min_messages = notice;

\set admin_claims '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}'
\set emp_claims '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}'
\set gone_claims '{"sub":"00000000-0000-0000-0000-000000000003","role":"authenticated"}'
\set stray_claims '{"sub":"00000000-0000-0000-0000-000000000004","role":"authenticated"}'
\set new_claims '{"sub":"00000000-0000-0000-0000-000000000006","role":"authenticated"}'
\set emp '00000000-0000-0000-0000-000000000002'
\set new '00000000-0000-0000-0000-000000000006'

create function tests.full_intro() returns jsonb language sql immutable as $$
  select jsonb_build_object(
    'about_me', E'  From Jacksonville, Florida.\n',
    'hobbies', 'Fishing and pickup basketball',
    'days_off', 'Beach with my family',
    'passions', 'Getting my real estate license',
    'fun_fact', 'I once sold a sofa to a sofa designer',
    'looking_forward', 'Learning the bedroom collections')
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

-- ---------------------------------------------------------------- fixtures (as the database owner)
insert into auth.users (id, email) values (:'new', 'new@store.test');
insert into public.profiles (id, email, full_name, role, status) values (:'new', 'new@store.test', 'New Hire', 'employee', 'active');
select id as b_l1 from public.cert_lessons where key = 'bedroom.frames' \gset

-- ---------------------------------------------------------------- nobody reads the tables directly
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'new_claims', true);
select tests.throws('an employee cannot read introductions directly', $$select * from public.employee_introductions$$, '42501');
select tests.throws('an employee cannot write their introduction directly',
  $$insert into public.employee_introductions (user_id, completed_at) values (auth.uid(), now())$$, '42501');
select tests.throws('an employee cannot read the video settings directly', $$select * from public.onboarding_settings$$, '42501');
select tests.throws('an employee cannot change the video settings directly',
  $$update public.onboarding_settings set video_kind = 'none'$$, '42501');
select tests.throws('the internal employee check is not callable', $$select public.onboarding_require_employee()$$, '42501');
select tests.throws('the internal video helper is not callable', $$select public.onboarding_video_json()$$, '42501');
select tests.throws('the internal progress helper is not callable',
  format($$select public.onboarding_video_progress_json(%L)$$, :'new'), '42501');
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.throws('the administrator cannot read introductions directly either',
  $$select * from public.employee_introductions$$, '42501');
rollback;

begin;
set local role anon;
select tests.throws('anon cannot load onboarding', $$select public.onboarding_status()$$, '42501');
select tests.throws('anon cannot save an introduction', $$select public.onboarding_save('{}'::jsonb, true)$$, '42501');
select tests.throws('anon cannot load the admin overview', $$select public.admin_onboarding_overview()$$, '42501');
select tests.throws('anon cannot change the video',
  $$select public.admin_set_onboarding_video('none', null, null, null)$$, '42501');
rollback;

-- ---------------------------------------------------------------- a new employee's first sign-in
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('a new employee must onboard first, starting on the welcome page',
  (public.onboarding_status() ->> 'required')::boolean and public.onboarding_status() ->> 'step' = 'welcome');
select tests.ok('the certification overview shows before onboarding, all locked',
  (select bool_and(e ->> 'status' = 'locked' and not (e ->> 'authorized')::boolean) and count(*) >= 1
     from jsonb_array_elements(public.cert_my_overview()) e));
select tests.throws('lessons are locked until onboarding is complete',
  format($$select public.cert_get_lesson(%L)$$, :'b_l1'), 'P0001');
select tests.throws('lessons cannot be completed before onboarding',
  format($$select public.cert_complete_lesson(%L)$$, :'b_l1'), 'P0001');
select tests.ok('finishing the welcome page moves on to the introduction',
  public.onboarding_save('{}'::jsonb, true) ->> 'step' = 'introduction');
select tests.ok('saving an answer returns it',
  public.onboarding_save('{"about_me":"From Jacksonville"}'::jsonb) -> 'answers' ->> 'about_me' = 'From Jacksonville');
select tests.ok('a saved answer comes back on the next visit',
  public.onboarding_status() -> 'answers' ->> 'about_me' = 'From Jacksonville');
select tests.ok('saving one answer keeps the others',
  public.onboarding_save('{"hobbies":"Fishing"}'::jsonb) -> 'answers' ->> 'about_me' = 'From Jacksonville');
select tests.ok('the step stays on the introduction after leaving and coming back',
  public.onboarding_status() ->> 'step' = 'introduction' and (public.onboarding_status() ->> 'required')::boolean);
select tests.throws('unknown questions are rejected', $$select public.onboarding_save('{"salary":"x"}'::jsonb)$$, '22023');
select tests.throws('answers must be text', $$select public.onboarding_save('{"fun_fact":5}'::jsonb)$$, '22023');
select tests.throws('answers over 2,000 characters are rejected',
  $$select public.onboarding_save(jsonb_build_object('fun_fact', repeat('x', 2001)))$$, '22023');
select tests.throws('an introduction with empty answers cannot be submitted',
  $$select public.onboarding_complete('{}'::jsonb)$$, '22023');
select tests.throws('blank answers don''t count',
  $$select public.onboarding_complete(tests.full_intro() || jsonb_build_object('passions', E'   \n '))$$, '22023');
select tests.throws('lessons are still locked after a failed submit',
  format($$select public.cert_get_lesson(%L)$$, :'b_l1'), 'P0001');
select tests.ok('submitting the introduction starts training at the first bedroom lesson',
  (select r -> 'start' ->> 'lesson' = :'b_l1' and r -> 'start' ->> 'category' = 'bedroom' and r ->> 'completed_at' is not null
     from public.onboarding_complete(tests.full_intro()) r));
select tests.ok('onboarding is complete and not asked again',
  public.onboarding_status() ->> 'step' = 'complete' and not (public.onboarding_status() ->> 'required')::boolean);
select tests.ok('answers are tidied when submitted',
  public.onboarding_status() -> 'answers' ->> 'about_me' = 'From Jacksonville, Florida.');
select tests.ok('training unlocks once onboarding is complete', jsonb_array_length(public.cert_my_overview()) >= 1);
select tests.ok('the first lesson opens once onboarding is complete',
  public.cert_get_lesson(:'b_l1') -> 'lesson' ->> 'body' is not null);
select tests.throws('a submitted introduction cannot be edited', $$select public.onboarding_save('{"fun_fact":"new"}'::jsonb)$$, 'P0001');
select tests.throws('an introduction cannot be submitted twice', $$select public.onboarding_complete(tests.full_intro())$$, 'P0001');

select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('the administrator can read the submitted introduction',
  (select r ->> 'status' = 'complete' and r -> 'answers' ->> 'fun_fact' = 'I once sold a sofa to a sofa designer'
          and r ->> 'completed_at' is not null and (r ->> 'answered')::int = 6
     from public.admin_employee_introduction(:'new') r));
select tests.ok('completing onboarding is logged with the employee and date',
  exists (select 1 from public.admin_activity_log
           where action = 'onboarding.completed' and target_id = :'new' and actor_id = :'new' and created_at is not null));
select tests.ok('the admin overview lists the employee as complete',
  exists (select 1 from jsonb_array_elements(public.admin_onboarding_overview() -> 'employees') e
           where e ->> 'id' = :'new' and e ->> 'status' = 'complete'));
rollback;

begin;
set local role authenticated;
select set_config('request.jwt.claims', :'new_claims', true);
select public.onboarding_save('{"about_me":"Just a draft"}'::jsonb, true);
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('the administrator sees progress, but not answers that haven''t been submitted',
  (select r ->> 'status' = 'in_progress' and (r ->> 'answered')::int = 1 and r -> 'answers' = 'null'::jsonb
     from public.admin_employee_introduction(:'new') r));
rollback;

-- ---------------------------------------------------------------- everyone else
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('an employee who already onboarded goes straight to training',
  not (public.onboarding_status() ->> 'required')::boolean and jsonb_array_length(public.cert_my_overview()) >= 1);
select tests.throws('an employee cannot read someone else''s introduction',
  format($$select public.admin_employee_introduction(%L)$$, :'new'), '42501');
select tests.throws('an employee cannot load the onboarding overview', $$select public.admin_onboarding_overview()$$, '42501');
select tests.throws('an employee cannot change the welcome video',
  $$select public.admin_set_onboarding_video('none', null, null, null)$$, '42501');
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('the administrator never has to onboard',
  not (public.onboarding_status() ->> 'required')::boolean and public.onboarding_status() ->> 'step' = 'not_needed');
select tests.throws('the administrator has no introduction to fill in', $$select public.onboarding_save('{}'::jsonb, true)$$, '42501');
select tests.throws('the administrator cannot read an introduction for a non-employee',
  $$select public.admin_employee_introduction('00000000-0000-0000-0000-000000000001')$$, 'P0002');
select set_config('request.jwt.claims', :'gone_claims', true);
select tests.throws('a deactivated employee cannot load onboarding', $$select public.onboarding_status()$$, '42501');
select tests.throws('a deactivated employee cannot save an introduction', $$select public.onboarding_save('{}'::jsonb, true)$$, '42501');
select set_config('request.jwt.claims', :'stray_claims', true);
select tests.throws('a sign-in without an academy profile cannot load onboarding', $$select public.onboarding_status()$$, '42501');
rollback;

-- ---------------------------------------------------------------- the welcome video
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.ok('there is no video until the owner adds one', public.admin_onboarding_overview() -> 'video' ->> 'kind' = 'none');
select tests.ok('the administrator can set an uploaded video with a thumbnail',
  (select r ->> 'kind' = 'upload' and r ->> 'video_path' = 'welcome/1733400000-welcome.mp4'
          and r ->> 'poster_path' = 'welcome/1733400000-thumb.jpg'
     from public.admin_set_onboarding_video('upload', 'welcome/1733400000-welcome.mp4', 'welcome/1733400000-thumb.jpg', 120) r));
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('employees get the video with their onboarding status',
  public.onboarding_status() -> 'video' ->> 'video_path' = 'welcome/1733400000-welcome.mp4'
  and (public.onboarding_status() -> 'video' ->> 'duration')::numeric = 120);
select set_config('request.jwt.claims', :'admin_claims', true);
select tests.throws('video links are no longer accepted (they can''t be tracked)',
  $$select public.admin_set_onboarding_video('embed', null, null, null)$$, '22023');
select tests.throws('a negative video length is refused',
  $$select public.admin_set_onboarding_video('upload', 'welcome/a.mp4', null, -5)$$, '22023');
select tests.throws('an uploaded video needs a file', $$select public.admin_set_onboarding_video('upload', null, null, null)$$, '22023');
select tests.throws('file paths must stay in the welcome folder',
  $$select public.admin_set_onboarding_video('upload', 'welcome/../secret.mp4', null, null)$$, '22023');
select tests.throws('thumbnail paths must stay in the welcome folder',
  $$select public.admin_set_onboarding_video('upload', 'welcome/a.mp4', 'other/thumb.jpg', null)$$, '22023');
select tests.ok('changing only the thumbnail keeps the video length',
  (public.admin_set_onboarding_video('upload', 'welcome/1733400000-welcome.mp4', null, null) ->> 'duration')::numeric = 120);
select tests.throws('unknown video kinds are refused', $$select public.admin_set_onboarding_video('stream', null, null, null)$$, '22023');
select tests.ok('the administrator can remove the video',
  public.admin_set_onboarding_video('none', null, null, null) ->> 'kind' = 'none');
select tests.ok('video changes are logged',
  (select count(*) from public.admin_activity_log where action = 'onboarding.video_updated') = 3);
rollback;

-- ---------------------------------------------------------------- the video must be watched in full
begin;
set local role authenticated;
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_set_onboarding_video('upload', 'welcome/1733400000-welcome.mp4', null, 60);
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('the video is required and nothing is watched yet',
  (select (v ->> 'required')::boolean and not (v ->> 'completed')::boolean and (v ->> 'furthest')::numeric = 0
     from (select public.onboarding_status() -> 'video_progress' v) x));
select tests.throws('NEXT is refused before the video is watched',
  $$select public.onboarding_save('{}'::jsonb, true)$$, 'P0001');
select tests.throws('finishing the introduction is refused before the video is watched',
  $$select public.onboarding_complete(tests.full_intro())$$, 'P0001');
select tests.ok('jumping to the end only counts a few seconds',
  (public.onboarding_video_progress(60, 60) ->> 'furthest')::numeric <= 4);
select tests.ok('the jump didn''t finish the video', not (public.onboarding_status() -> 'video_progress' ->> 'completed')::boolean);
select tests.throws('an invalid position is refused', $$select public.onboarding_video_progress(-1, 60)$$, '22023');
-- Pretend the employee has been watching for 30 seconds since the last report.
reset role;
update public.employee_introductions set video_progress_at = clock_timestamp() - interval '30 seconds'
 where user_id = :'new';
set local role authenticated;
select tests.ok('progress moves forward at playback speed',
  (public.onboarding_video_progress(34, 60) ->> 'furthest')::numeric = 34);
select tests.ok('going back doesn''t lose progress',
  (public.onboarding_video_progress(10, 60) ->> 'furthest')::numeric = 34);
select tests.ok('progress is kept across visits (refresh or reopen)',
  (public.onboarding_status() -> 'video_progress' ->> 'furthest')::numeric = 34);
reset role;
update public.employee_introductions set video_progress_at = clock_timestamp() - interval '26 seconds'
 where user_id = :'new';
set local role authenticated;
select tests.ok('reaching the end marks the video watched',
  (select (v ->> 'completed')::boolean and v ->> 'completed_at' is not null
     from (select public.onboarding_video_progress(60, 60) v) x));
select tests.ok('NEXT works once the video is watched',
  public.onboarding_save('{}'::jsonb, true) ->> 'step' = 'introduction');
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_set_onboarding_video('upload', 'welcome/1733500000-new.mp4', null, 90);
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('a watched video stays watched when the video is replaced later',
  (public.onboarding_status() -> 'video_progress' ->> 'completed')::boolean);
rollback;

begin;
set local role authenticated;
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_set_onboarding_video('upload', 'welcome/1733400000-welcome.mp4', null, null);
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('without a recorded length, the player''s length is used',
  (public.onboarding_video_progress(2, 45) ->> 'duration')::numeric = 45);
reset role;
update public.employee_introductions set video_progress_at = clock_timestamp() - interval '40 seconds'
 where user_id = :'new';
set local role authenticated;
select tests.ok('a later, shorter length claim doesn''t replace it',
  (public.onboarding_video_progress(10, 10) ->> 'duration')::numeric = 45
  and not (public.onboarding_status() -> 'video_progress' ->> 'completed')::boolean);
select set_config('request.jwt.claims', :'admin_claims', true);
select public.admin_set_onboarding_video('upload', 'welcome/1733600000-other.mp4', null, 30);
select set_config('request.jwt.claims', :'new_claims', true);
select tests.ok('an unfinished video starts over when it''s replaced',
  (public.onboarding_status() -> 'video_progress' ->> 'furthest')::numeric = 0);
select set_config('request.jwt.claims', :'emp_claims', true);
select tests.ok('employees who finished onboarding before the video was added aren''t asked to watch it',
  (public.onboarding_status() -> 'video_progress' ->> 'completed')::boolean);
rollback;

do $$ begin raise notice 'ALL ONBOARDING TESTS PASSED'; end $$;

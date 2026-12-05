-- Security tests for the Sales Academy database. Run with supabase/tests/run.sh.
-- Every check raises an error on failure, so the run stops at the first problem.
\set ON_ERROR_STOP on
set client_min_messages = notice;

create schema tests;
grant usage on schema tests to anon, authenticated, service_role;

create function tests.ok(description text, passed boolean) returns void language plpgsql as $$
begin
  if passed is not true then
    raise exception 'FAIL: %', description;
  end if;
  raise notice 'ok - %', description;
end $$;

-- Runs a statement that must fail (optionally with a specific SQLSTATE).
create function tests.throws(description text, statement text, expected_state text default null)
returns void language plpgsql as $$
begin
  begin
    execute statement;
  exception when others then
    if expected_state is not null and sqlstate <> expected_state then
      raise exception 'FAIL: % (expected %, got %: %)', description, expected_state, sqlstate, sqlerrm;
    end if;
    raise notice 'ok - % (%)', description, sqlstate;
    return;
  end;
  raise exception 'FAIL: % (statement succeeded but should have failed)', description;
end $$;

-- Number of rows an UPDATE touched.
create function tests.rows_updated(statement text) returns integer language plpgsql as $$
declare n integer;
begin
  execute statement;
  get diagnostics n = row_count;
  return n;
end $$;

grant execute on all functions in schema tests to anon, authenticated, service_role;

-- ---------------------------------------------------------------- fixtures (as the database owner)
insert into auth.users (id, email, last_sign_in_at) values
  ('00000000-0000-0000-0000-000000000001', 'Owner@Store.test', now()),
  ('00000000-0000-0000-0000-000000000002', 'emp1@store.test', now() - interval '1 day'),
  ('00000000-0000-0000-0000-000000000003', 'emp2@store.test', null),
  ('00000000-0000-0000-0000-000000000004', 'stray@store.test', null),
  ('00000000-0000-0000-0000-000000000005', 'second@store.test', null);

select public.provision_admin('owner@store.test', 'Store Owner');

insert into public.profiles (id, email, full_name, invited_by) values
  ('00000000-0000-0000-0000-000000000002', 'emp1@store.test', 'Employee One', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', 'emp2@store.test', 'Employee Two', '00000000-0000-0000-0000-000000000001');

update public.profiles set status = 'deactivated', deactivated_at = now()
 where id = '00000000-0000-0000-0000-000000000003';

insert into public.invitations (email, token_hash, invited_by, expires_at) values
  ('new@store.test', encode(sha256('token-new'), 'hex'), '00000000-0000-0000-0000-000000000001', now() + interval '48 hours'),
  ('late@store.test', encode(sha256('token-late'), 'hex'), '00000000-0000-0000-0000-000000000001', now() - interval '1 hour');

insert into public.password_resets (user_id, token_hash, requested_by, expires_at) values
  ('00000000-0000-0000-0000-000000000002', encode(sha256('reset-1'), 'hex'), 'self', now() + interval '1 hour');

-- ---------------------------------------------------------------- single administrator
select tests.ok('provision_admin created exactly one admin',
  (select count(*) from public.profiles where role = 'admin') = 1);
select tests.ok('admin email is stored lowercase',
  (select email from public.profiles where role = 'admin') = 'owner@store.test');
select tests.throws('a second provision_admin is refused',
  $$select public.provision_admin('second@store.test')$$);
select tests.throws('inserting an admin row directly is refused (even as owner)',
  $$insert into public.profiles (id, email, role) values ('00000000-0000-0000-0000-000000000005', 'second@store.test', 'admin')$$,
  '42501');
select tests.throws('the admin account cannot be deactivated',
  $$update public.profiles set status = 'deactivated' where role = 'admin'$$, '42501');
select tests.throws('the admin account cannot be deleted',
  $$delete from public.profiles where role = 'admin'$$, '42501');
select tests.throws('deleting the admin auth user is blocked too',
  $$delete from auth.users where id = '00000000-0000-0000-0000-000000000001'$$, '42501');
select tests.throws('roles cannot be changed with a plain update, even by the owner',
  $$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000002'$$, '42501');

-- ---------------------------------------------------------------- employee (emp1)
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}';

select tests.ok('employee sees only their own profile',
  (select count(*) from public.profiles) = 1
  and (select id from public.profiles) = '00000000-0000-0000-0000-000000000002');
select tests.ok('employee is not admin', public.is_admin() = false);
select tests.ok('employee is an active member', public.is_active_member() = true);
select tests.ok('employee can rename themselves',
  tests.rows_updated($$update public.profiles set full_name = ' Emp One ' where id = auth.uid()$$) = 1);
select tests.ok('names are trimmed', (select full_name from public.profiles) = 'Emp One');
select tests.ok('employee cannot rename someone else (0 rows)',
  tests.rows_updated($$update public.profiles set full_name = 'x' where id = '00000000-0000-0000-0000-000000000003'$$) = 0);
select tests.throws('employee cannot change their role',
  $$update public.profiles set role = 'admin' where id = auth.uid()$$, '42501');
select tests.throws('employee cannot change their status',
  $$update public.profiles set status = 'active' where id = auth.uid()$$, '42501');
select tests.throws('employee cannot change their email',
  $$update public.profiles set email = 'x@y.z' where id = auth.uid()$$, '42501');
select tests.throws('employee cannot create profiles',
  $$insert into public.profiles (id, email) values ('00000000-0000-0000-0000-000000000004', 'stray@store.test')$$, '42501');
select tests.throws('employee cannot delete profiles',
  $$delete from public.profiles where id = auth.uid()$$, '42501');
select tests.ok('employee sees no invitations', (select count(*) from public.invitations) = 0);
select tests.ok('employee sees no invitation overview rows', (select count(*) from public.invitation_overview) = 0);
select tests.throws('employee cannot read token hashes',
  $$select token_hash from public.invitations$$, '42501');
select tests.throws('employee cannot create invitations',
  $$insert into public.invitations (email, token_hash) values ('a@b.co', repeat('a', 64))$$, '42501');
select tests.throws('employee cannot read password resets',
  $$select * from public.password_resets$$, '42501');
select tests.throws('employee cannot read rate limits',
  $$select * from public.rate_limit_hits$$, '42501');
select tests.ok('employee sees no activity log', (select count(*) from public.admin_activity_log) = 0);
select tests.throws('employee cannot write the activity log',
  $$insert into public.admin_activity_log (action) values ('forged')$$, '42501');
select tests.throws('employee cannot load admin stats',
  $$select public.admin_dashboard_stats()$$, '42501');
select tests.throws('employee cannot load the employee directory',
  $$select * from public.admin_employee_directory()$$, '42501');
select tests.throws('employee cannot provision an admin',
  $$select public.provision_admin('emp1@store.test')$$, '42501');
select tests.throws('employee cannot transfer the admin role',
  $$select public.transfer_admin('emp1@store.test')$$, '42501');
select tests.throws('employee cannot use the rate limiter',
  $$select public.rate_limit_hit('x', 1, 60)$$, '42501');
rollback;

-- ---------------------------------------------------------------- deactivated employee (emp2)
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000003","role":"authenticated"}';
select tests.ok('deactivated employee still sees own profile (to show the deactivated notice)',
  (select status from public.profiles) = 'deactivated');
select tests.ok('deactivated employee is not an active member', public.is_active_member() = false);
select tests.throws('deactivated employee cannot reactivate themselves',
  $$update public.profiles set status = 'active' where id = auth.uid()$$, '42501');
rollback;

-- ---------------------------------------------------------------- auth user without a profile
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000004","role":"authenticated"}';
select tests.ok('a stray sign-up sees no profiles', (select count(*) from public.profiles) = 0);
select tests.ok('a stray sign-up is not admin', public.is_admin() = false);
select tests.ok('a stray sign-up is not a member', public.is_active_member() = false);
select tests.throws('a stray sign-up cannot create its own profile',
  $$insert into public.profiles (id, email) values (auth.uid(), 'stray@store.test')$$, '42501');
rollback;

-- ---------------------------------------------------------------- anonymous visitor
begin;
set local role anon;
select tests.throws('anon cannot read profiles', $$select * from public.profiles$$, '42501');
select tests.throws('anon cannot read invitations', $$select id from public.invitations$$, '42501');
select tests.throws('anon cannot read the invitation overview', $$select * from public.invitation_overview$$, '42501');
select tests.throws('anon cannot read the activity log', $$select * from public.admin_activity_log$$, '42501');
select tests.throws('anon cannot call is_admin', $$select public.is_admin()$$, '42501');
select tests.throws('anon cannot load admin stats', $$select public.admin_dashboard_stats()$$, '42501');
select tests.throws('anon cannot provision an admin', $$select public.provision_admin('stray@store.test')$$, '42501');
rollback;

-- ---------------------------------------------------------------- administrator
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';
select tests.ok('admin is admin', public.is_admin() = true);
select tests.ok('admin sees every profile', (select count(*) from public.profiles) = 3);
select tests.ok('admin can rename an employee',
  tests.rows_updated($$update public.profiles set full_name = 'Employee 1' where id = '00000000-0000-0000-0000-000000000002'$$) = 1);
select tests.throws('admin cannot change roles from the API',
  $$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000002'$$, '42501');
select tests.throws('admin cannot change status directly (only via the Edge Function)',
  $$update public.profiles set status = 'active' where id = '00000000-0000-0000-0000-000000000003'$$, '42501');
select tests.ok('admin sees invitations', (select count(*) from public.invitations) = 2);
select tests.throws('admin cannot read token hashes', $$select token_hash from public.invitations$$, '42501');
select tests.throws('admin cannot write invitations directly',
  $$update public.invitations set status = 'revoked'$$, '42501');
select tests.ok('overview marks an old pending invitation as expired',
  (select effective_status from public.invitation_overview where email = 'late@store.test') = 'expired');
select tests.ok('overview keeps a fresh invitation pending',
  (select effective_status from public.invitation_overview where email = 'new@store.test') = 'pending');
select tests.ok('admin sees the activity log', (select count(*) from public.admin_activity_log) >= 1);
select tests.throws('admin cannot forge activity log rows',
  $$insert into public.admin_activity_log (action) values ('forged')$$, '42501');
select tests.throws('admin cannot read password resets', $$select * from public.password_resets$$, '42501');
select tests.ok('dashboard stats count employees',
  (public.admin_dashboard_stats() ->> 'total_employees')::int = 2
  and (public.admin_dashboard_stats() ->> 'active_employees')::int = 1
  and (public.admin_dashboard_stats() ->> 'deactivated_employees')::int = 1
  and (public.admin_dashboard_stats() ->> 'signed_in_last_7_days')::int = 1);
select tests.ok('dashboard stats count invitations',
  (public.admin_dashboard_stats() ->> 'pending_invitations')::int = 1
  and (public.admin_dashboard_stats() ->> 'expired_invitations')::int = 1);
select tests.ok('employee directory lists everyone with last sign-in',
  (select count(*) from public.admin_employee_directory()) = 3
  and (select last_sign_in_at is not null from public.admin_employee_directory()
        where email = 'emp1@store.test'));
select tests.throws('admin cannot provision another admin from the API',
  $$select public.provision_admin('second@store.test')$$, '42501');
rollback;

-- ---------------------------------------------------------------- service role (Edge Functions)
begin;
set local role service_role;
select tests.throws('even the service role cannot change roles',
  $$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000002'$$, '42501');
select tests.throws('even the service role cannot create a second admin',
  $$insert into public.profiles (id, email, role) values ('00000000-0000-0000-0000-000000000005', 'second@store.test', 'admin')$$,
  '42501');
select tests.throws('the service role cannot run provision_admin',
  $$select public.provision_admin('second@store.test')$$, '42501');
select tests.ok('service role can deactivate an employee',
  tests.rows_updated($$update public.profiles set status = 'deactivated' where id = '00000000-0000-0000-0000-000000000002'$$) = 1);
select tests.ok('rate limiter allows up to the limit',
  public.rate_limit_hit('t', 2, 60) and public.rate_limit_hit('t', 2, 60));
select tests.ok('rate limiter blocks past the limit', public.rate_limit_hit('t', 2, 60) = false);
select tests.throws('activity log rows cannot be edited',
  $$update public.admin_activity_log set action = 'x'$$, '42501');
select tests.throws('activity log rows cannot be deleted',
  $$delete from public.admin_activity_log$$, '42501');
rollback;

-- ---------------------------------------------------------------- invitations
select tests.throws('only one pending invitation per email',
  $$insert into public.invitations (email, token_hash) values ('new@store.test', encode(sha256('dup'), 'hex'))$$,
  '23505');
select tests.throws('invitation emails must be lowercase',
  $$insert into public.invitations (email, token_hash) values ('Upper@store.test', encode(sha256('up'), 'hex'))$$,
  '23514');
select tests.throws('invitation tokens must be SHA-256 hex hashes',
  $$insert into public.invitations (email, token_hash) values ('raw@store.test', 'plain-token')$$, '23514');
update public.invitations set status = 'revoked', revoked_at = now() where email = 'new@store.test';
select tests.ok('a revoked email can be invited again',
  tests.rows_updated($$insert into public.invitations (email, token_hash) values ('new@store.test', encode(sha256('again'), 'hex'))$$) = 1);
select tests.ok('invitations default to a 48-hour expiry',
  (select expires_at - created_at from public.invitations where token_hash = encode(sha256('again'), 'hex'))
    = interval '48 hours');

-- ---------------------------------------------------------------- email sync and admin transfer
update auth.users set email = 'Emp1.New@store.test' where id = '00000000-0000-0000-0000-000000000002';
select tests.ok('profile email follows an Auth email change',
  (select email from public.profiles where id = '00000000-0000-0000-0000-000000000002') = 'emp1.new@store.test');

select public.transfer_admin('emp1.new@store.test');
select tests.ok('transfer_admin moves the role',
  (select email from public.profiles where role = 'admin') = 'emp1.new@store.test'
  and (select role from public.profiles where email = 'owner@store.test') = 'employee');
select tests.ok('still exactly one admin after transfer',
  (select count(*) from public.profiles where role = 'admin') = 1);
select tests.throws('cannot transfer to a deactivated account',
  $$select public.transfer_admin('emp2@store.test')$$);
select public.transfer_admin('owner@store.test');
select tests.ok('transfer back works', (select email from public.profiles where role = 'admin') = 'owner@store.test');

do $$ begin raise notice 'ALL SECURITY TESTS PASSED'; end $$;

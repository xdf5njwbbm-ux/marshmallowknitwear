# Furniture Source FL Sales Academy

Private training and certification portal for the Furniture Source FL sales team. It has two sides: an **administrator dashboard** (one administrator only) and an **employee training portal**. Nobody can sign up on their own. Employees join only through an invitation from the administrator.

Stack: React 19, Vite, Tailwind CSS v4, Supabase (Postgres with row-level security, Auth, Edge Functions), Resend for email, hosted on GitHub Pages.

## Build status

| Phase | Scope | Status |
|---|---|---|
| 1 | Sign-in, invitations, password resets, single administrator, employee management, activity log, database security | **Done** |
| 2 | Modules, lessons, quizzes, saving every answer and attempt, progress, retakes | Next |
| 3 | Full curriculum: 12 modules, brand sections, financing, 21-piece package, protection plan, 30+ objections, 200+ questions, admin content editor with versioning | Planned |
| 4 | Customer simulator, certificates (3 levels), admin analytics and report exports | Planned |

The training screens in Phase 1 show honest empty states ("No modules assigned yet") rather than placeholder data.

## How accounts work

1. **The administrator** is created once by the database owner (see setup step 5). A unique index allows only one admin row, and no API call or browser request can change anyone's role.
2. **The administrator invites an employee** from *Invitations* by entering their email. The Edge Function creates a random 256-bit token, stores only its SHA-256 hash, and emails the link (`/accept-invite#token=…`). If email isn't set up yet, or it fails, the admin gets the link to copy or share by text. The link is shown only once.
3. **Invitations expire after 48 hours** and work once. The admin can resend one (this issues a new link and kills the old one) or revoke it. Statuses: pending, expired, accepted, revoked. One open invitation per email. Emails that already have an account can't be invited again.
4. **The employee opens the link**, sets their name and a password (10+ characters, with a letter and a number), and is signed in. The token is claimed atomically before the account is created, so it can't be used twice.
5. **Password resets** use the same single-use hashed-token method: 1 hour when the employee requests one, 24 hours when the admin sends one. Resetting never reveals whether an email has an account.
6. **Deactivating** an employee blocks sign-in (Auth ban) and database access (row-level security) right away. Their history is kept, and they can be reactivated.

Every invitation, sign-up, reset and account change is written to an append-only activity log. Nobody can edit or delete it, including the service role.

### Security rules enforced by the database

- Employees can read only their own profile and can change only their display name.
- The administrator can read everyone's profile, invitations and the activity log. They still can't change roles or write invitations directly. Those go through the Edge Functions.
- Token hashes, password resets and rate-limit data aren't readable from the browser by anyone.
- Someone with a Supabase sign-in but no academy profile (for example, if public sign-ups were ever turned on by mistake) sees nothing.
- The administrator account can't be deactivated or deleted.

`supabase/tests/security_test.sql` checks all of this (81 checks) against the real migrations.

## Setup

### 1. Supabase project

Create a **separate** Supabase project for the academy. Don't share one with another app: the single-administrator and invite-only rules apply to the whole project's sign-ins.

In **Authentication → Sign In / Providers**, turn **off** "Allow new users to sign up". Under **Authentication → Policies** (or Passwords), set the minimum password length to 10.

### 2. Database

Apply the migrations in `supabase/migrations/` in filename order, using the SQL editor or the CLI:

```bash
npx supabase link --project-ref YOUR-PROJECT-REF
npx supabase db push
```

### 3. Edge Functions

```bash
npx supabase functions deploy admin-invitations admin-employees accept-invite password-reset
```

`supabase/config.toml` turns off the gateway JWT check for these four. The admin functions verify the caller themselves, and the public ones work from one-time tokens.

### 4. Edge Function secrets

Set these under **Project Settings → Edge Functions → Secrets**, or with `npx supabase secrets set NAME=value`:

| Secret | Required | Example | What it's for |
|---|---|---|---|
| `SITE_URL` | yes | `https://xdf5njwbbm-ux.github.io/marshmallowknitwear` | Base for invitation and reset links. No trailing slash. |
| `RESEND_API_KEY` | for email | `re_…` | From [resend.com](https://resend.com). Without it, the admin copies links by hand. |
| `MAIL_FROM` | for email | `Furniture Source FL Sales Academy <training@furnituresourcefl.com>` | The domain must be verified in Resend. That needs DNS records added by whoever manages furnituresourcefl.com. |
| `MAIL_REPLY_TO` | no | `manager@furnituresourcefl.com` | Where replies go. |
| `EXTRA_ALLOWED_ORIGINS` | no | `https://preview.example.com` | Extra sites allowed to call the functions (comma-separated). The `SITE_URL` origin and localhost are always allowed. |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to Edge Functions automatically.

### 5. Create the administrator (once)

1. **Authentication → Users → Add user → Create new user.** Enter the administrator's email and a password, and tick **Auto Confirm User**.
2. In the **SQL editor**, run:

   ```sql
   select public.provision_admin('manager@furnituresourcefl.com', 'Full Name');
   ```

This works only once. To hand the role to someone else later, invite them as an employee first, then run `select public.transfer_admin('their@email.com');`. Only the database owner can run these two functions.

### 6. GitHub Pages

1. **Settings → Pages → Source: GitHub Actions.**
2. **Settings → Secrets and variables → Actions → Variables** (all optional):
   - `SUPABASE_URL` / `SUPABASE_ANON_KEY`: only needed to point the site at a different project. The live project's URL and publishable key (`enaptnexhwpigpwuncwh`) are built into `src/lib/supabase.ts` as defaults. Both are public by design.
   - `CUSTOM_DOMAIN`: for example `training.furnituresourcefl.com`

Every push to `main` runs the tests and then deploys.

### 7. Custom domain (optional)

Add a DNS `CNAME` record from `training.furnituresourcefl.com` to `xdf5njwbbm-ux.github.io`, set the `CUSTOM_DOMAIN` variable, and update the `SITE_URL` secret to `https://training.furnituresourcefl.com`.

## Development

```bash
cp .env.example .env.local   # fill in the two values
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests for tokens, password rules, email templates and CORS |
| `npm run test:db` | Database security tests on a throwaway PostgreSQL (needs PostgreSQL 15+ installed, or `DATABASE_URL` pointing to an empty database) |
| `npm run check:functions` | Type-checks the Edge Functions with Deno |
| `npm run test:ui` | Clicks through every screen at phone and desktop size against a mocked backend and saves screenshots (needs Python Playwright) |
| `npm run build` | Type-check and production build |

Never point `test:db` at the real project. It creates fake Auth tables.

## Project layout

```
src/
  auth/              session, profile and route guards
  components/        UI kit, app shell, auth layout
  pages/auth/        sign in, forgot/reset password, accept invitation
  pages/employee/    employee home
  pages/admin/       overview, employees, employee detail, invitations, activity
supabase/
  migrations/        schema, row-level security, admin functions
  functions/         Edge Functions (+ _shared helpers used by the tests)
  tests/             database security tests
tests/               unit tests and the UI smoke test
```

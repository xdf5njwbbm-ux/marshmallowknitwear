# Furniture Source FL Sales Academy

Private training and certification portal for the Furniture Source FL sales team. It has two sides: an **administrator dashboard** (one administrator only) and an **employee training portal**. Nobody can sign up on their own. Employees join only through an invitation from the administrator.

Stack: React 19, Vite, Tailwind CSS v4, Supabase (Postgres with row-level security, Auth, Edge Functions), Resend for email, hosted on GitHub Pages.

## Build status

| Phase | Scope | Status |
|---|---|---|
| 1 | Sign-in, invitations, password resets, single administrator, employee management, activity log, database security | **Done** |
| 2 | Product-category certifications: per-category lessons, knowledge checks, exams and final exams graded on the server; authorization only when certified; admin overrides with reasons; retraining cycles; full history | **Done** (Bedroom content written; Furniture Care Protection is its own certification) |
| 2.5 | New-employee onboarding: owner welcome video and a personal introduction before training; admin video manager and introductions on each profile | **Done** |
| 3 | Content for Living Room, Dining Room, Mattresses and Home Office; financing; objections library; admin content editor with versioning | Next |
| 4 | Customer simulator, admin analytics and report exports | Planned |

Categories without published training show "Coming soon" rather than placeholder content.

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


## Onboarding (first sign-in)

The first time an employee signs in they see two pages before any training:

1. **Welcome to the team** with the owner's introduction video (16:9 player with a thumbnail and play button). The administrator uploads the video (MP4, MOV or WebM up to 50 MB on the Supabase Free plan) or pastes a YouTube, Vimeo or Loom link under **Onboarding** in the dashboard, and can add a thumbnail image. Uploaded files sit in a private storage bucket that only signed-in academy members can read.
2. **Let's get to know you**: six short questions. Answers save as they type, so they can leave and finish later. Submitting marks onboarding complete, logs it, and takes them straight to their first lesson. It's never shown again.

Training stays locked in the database until the introduction is submitted, not just hidden in the app. The administrator reads each person's answers in the **Personal Introduction** section of their employee profile (answers show once submitted; before that, just how many questions are done). Rules and tests: `supabase/migrations/20261205000400_onboarding.sql` and `supabase/tests/onboarding_test.sql`.

## How certifications work

Every furniture category (Bedroom, Living Room, Dining Room, Mattresses and Bedding, Home Office and Occasional) is its own certification, and so is Furniture Care Protection. Passing one never unlocks another.

1. **Lessons, in order.** Each lesson has a knowledge check (80% to pass). The next lesson opens only after the previous lesson and its check are done.
2. **Category exams** (identification, materials, brand, customer scenarios, protection plan where it applies) open once every lesson and check is passed. They pass at 85%.
3. **The final exam** opens once every other exam is passed. It draws questions from the whole category and passes at 90%.
4. **Failing** means reviewing the missed questions (with explanations) before a retake. Questions and answer order change on every attempt, and an unfinished attempt is always resumed, so nobody can redraw questions.
5. **Status** for each employee and category is one of: Locked, In progress, Exam required, Failed, Certified or Suspended. Only **Certified** means *authorized to sell*. It's computed from the records every time, so it can't drift or be set by hand.

The administrator can **suspend** and **reinstate** authorization, **require a retake** of a passed exam, **assign training** (lessons to redo) and **require retraining** for a whole category (product changes, new collections, financing or protection-plan terms, new policies). Every override needs a reason, is written to the activity log and the employee's training history, and can only remove or pause authorization. Nothing can mark someone as having passed.

All of this is enforced in the database (`supabase/migrations/20261205000200_certifications.sql`). The certification tables are closed to the browser. Employees and the administrator go through functions that check who's calling, grade on the server, and never send answer keys to employees. `supabase/tests/cert_test.sql` checks the rules (88 checks).

### Furniture Care Protection

Furniture Care Protection is its own certification, separate from the furniture categories (`content/certifications/furniture-care.mjs`). It has five lessons (why it matters; fabric, microfiber, A&P leather and vinyl; wood; outdoor; plan rules), each with a 10-question check, and a 20-question certification exam of customer scenarios that passes at 85%. Everything comes from the Furniture Care Protection brochure. The brochure doesn't give plan length, pricing, claim steps or the full exclusion list, so the lessons send employees to the complete plan (a copy is kept in the store) instead of guessing. Situations a list doesn't name are taught as "check the plan", never as covered or not covered.

### Preview access (review accounts)

An account on the `cert_preview_access` list can open every lesson, knowledge check and exam in any order, to review the training the way an employee sees it. It only unlocks: nothing is marked complete or passed, and certification still needs every lesson, check and exam actually done. No browser or API call can grant it. The database owner adds or removes accounts in the SQL editor:

```sql
insert into public.cert_preview_access (user_id, note)
select id, 'Test account' from public.profiles where full_name = 'Test Employee';
delete from public.cert_preview_access where user_id = (select id from public.profiles where full_name = 'Test Employee');
```

### Editing training content

Content lives in `content/certifications/<category>.mjs` (format in `content/certifications/schema.mjs`). Lessons and exams marked `awaiting` show as "Coming soon", and nobody can be certified in that category until they're filled in. After editing, generate a migration and apply it:

```bash
node scripts/build-cert-content.mjs supabase/migrations/$(date -u +%Y%m%d%H%M%S)_cert_content.sql
npm test   # checks the content and that the newest content migration is up to date
```

Add new questions at the end of a list and don't reorder them. Questions are keyed by position, and removed items are retired, not deleted, so past attempts keep their history.

## Product Library

The Product Library (`/library`) teaches the products on the store's own website, millyhomefurniture.com: 12 categories with 6 to 8 products each, using the site's photos (served from its image CDN, `cdn11.bigcommerce.com`), item numbers, specifications and descriptions. It's reading only, with no quizzes, and never shows prices or promotions because they change.

Content lives in `content/library/store/`:

- `library.json`: the categories, their order, cover product and product list
- `products/<id>.json`: one file per product, with `source` pointing at its page on the store website and a `notOnPage` list of details the page doesn't give
- `categories/<id>.md`: the "What to know" guide for each category
- `overview.md`: the "How to use the Product Library" page

`npm test` checks that every product comes from a store page, uses the store's photos and contains no dollar amounts or promotions. Only add facts the product's page states; anything else goes in `notOnPage`.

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
| `npm test` | Unit tests for tokens, password rules, email templates, CORS and certification content |
| `npm run test:db` | Database security and certification tests on a throwaway PostgreSQL (needs PostgreSQL 15+ installed, or `DATABASE_URL` pointing to an empty database) |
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
  pages/employee/    My Sales Certifications, category, lesson, exam
  pages/admin/       overview, employees, certifications, attempt review, invitations, activity
  pages/library/     Product Library: home, guide, category, product
content/
  certifications/    lesson and question content, one file per category
  library/store/     Product Library content from the store website
supabase/
  migrations/        schema, row-level security, certification engine, generated content
  functions/         Edge Functions (+ _shared helpers used by the tests)
  tests/             database security and certification tests
scripts/             content-to-SQL generator, SPA fallback
tests/               unit tests and the UI smoke test
```

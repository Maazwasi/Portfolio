# Deployment guide

The deployment order is: build locally → configure Supabase → verify public and admin flows → push to GitHub → deploy to Vercel → verify `maaz.wasi.co.in`.

## 1. Supabase project and migration

Create a Supabase project. Apply both files in [`supabase/migrations`](supabase/migrations) in filename order using the Supabase SQL Editor, or apply them through a linked Supabase CLI project. The first creates:

- `projects`, `project_technologies`, `project_media`, `project_links`
- `contact_messages`, `site_settings`, `portfolio_admins`
- constraints, indexes, updated timestamps and RLS policies
- a private `project-media` Storage bucket with administrator write policies
- three unpublished project drafts

The second migration grants the SQL table privileges needed for anonymous public reads and authenticated admin operations. RLS policies still decide which rows can be accessed.

Run each migration once. Do not manually create the seed records a second time.

Verify in the Supabase Table Editor that all three drafts have `published = false` and that the Storage bucket is **private**.

## 2. Environment variables

Copy `.env.example` to `.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=https://maaz.wasi.co.in
```

Find the URL and publishable key in Supabase **Project Settings → API Keys**. Use the modern publishable key (`sb_publishable_...`) if available. These values are safe for browser use because RLS guards data. Do not add the secret/service role key to the app. `.env.local` is ignored by Git.

## 3. First administrator

Before sending an invitation, set the Supabase **Authentication → URL Configuration → Site URL** to `https://maaz.wasi.co.in`. The default invite or recovery email redirects there with a one-time session in the URL fragment or a PKCE code in the query string. The homepage verifies the session, checks administrator membership, and displays a password form. After saving the password, the browser opens `/admin`. If custom SMTP is later configured and the invite email template becomes editable, it can instead link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite`; that route verifies the token on the server.

In Supabase **Authentication → Providers → Email**, disable public signups for this single-admin site. In **Authentication → Users**, invite `skmaazwasi@gmail.com` through the dashboard. Then, in the SQL Editor, grant membership using the real Auth user ID shown in the Users list:

```sql
insert into public.portfolio_admins (user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

There is no signup route or public membership policy. Keep this SQL operation in your trusted Supabase administrative session. The invited admin opens the invitation email and sets a unique password of at least 12 characters on the site. If the account was confirmed but no password was set, use `/admin/forgot-password` to request a recovery link. Test `/admin/login` with the authorized user, then confirm a different Auth user cannot enter the dashboard or mutate records.

For passwordless admin sign-in, `/admin/email-code` sends a code only to an existing Auth user (`shouldCreateUser: false`). In Supabase **Authentication → Email Templates → Magic link or OTP**, include `{{ .Token }}` in the email body so the email contains the six-digit code. The app verifies it with `verifyOtp`, then checks `portfolio_admins` before opening the dashboard. With the default template, Supabase sends a clickable magic link instead of a code.

## 4. Verify locally

Run `npm run typecheck` and `npm run build`, then `npm run dev`. Check:

1. `/projects` shows no seed drafts before publication; direct draft slugs return 404.
2. `/admin/login` rejects unauthenticated or unlisted users.
3. In the dashboard, edit a draft, upload an authentic screenshot, add alt text and publish it.
4. Confirm the project appears in the archive, search and filters work, and the case-study image loads.
5. Unpublish it and confirm its URL and image are no longer publicly accessible.
6. Submit `/contact` and confirm the private inbox receives it; mark it read/unread and delete a test submission.
7. Edit site settings and confirm public pages update. Check mobile navigation and dashboard at narrow widths.

Use genuine case-study details. The initial drafts intentionally leave unspecified sections empty.

## 5. GitHub and Vercel

After local verification, commit and push this repository to your GitHub remote. Import the repository into Vercel as a **Next.js** project. Add the three environment variables above to Production and Preview as appropriate. Set `NEXT_PUBLIC_SITE_URL` to the actual canonical URL for each environment if you need correct preview metadata. Deploy and inspect Vercel build logs.

Use `https://maaz.wasi.co.in` as the Supabase Auth Site URL. Add any necessary Vercel preview redirect URLs only if you use email invitation or password recovery flows there. Regular password login uses the same-origin app.

## 6. Domain

`maaz.wasi.co.in` is the selected canonical domain and is assigned to the Vercel project. Verify `/`, `/projects`, `/about`, `/contact`, `/admin/login`, `/sitemap.xml` and `/robots.txt` over HTTPS after every production deployment.

Do not declare deployment complete until Vercel shows a successful production deployment and the custom domain resolves and serves the site.

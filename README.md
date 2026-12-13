# WASI engineering portfolio

A Next.js 16, TypeScript and Supabase portfolio with a private editorial dashboard. The public site shows only published projects. The first migration seeds SWARMX, Intelligent Dead Reckoning and SPIN as unpublished drafts.

## Local setup

1. Install Node.js 20.9 or newer and run `npm install`.
2. Create a Supabase project. Apply both files in `supabase/migrations` in filename order using the SQL Editor or Supabase CLI.
3. Copy `.env.example` to `.env.local` and add your project URL and publishable key. Never add a service role key to browser variables.
4. Create your first administrator using the procedure in [DEPLOYMENT.md](DEPLOYMENT.md#first-administrator).
5. Run `npm run dev` and open `http://localhost:3000`. Sign in at `/admin/login`.

Without Supabase variables, the public layout renders with an empty project archive for design review. Login and contact submissions remain unavailable until the project is configured.

## Commands

```bash
npm run dev
npm run typecheck
npm run build
npm start
```

## Structure

| Path | Responsibility |
| --- | --- |
| `src/app/(public)` | Homepage, projects, case studies, about and contact |
| `src/app/admin` | Private CMS and sign in |
| `src/app/auth/confirm` | Optional server-side invitation verification |
| `src/app/api/media` | RLS-aware private bucket image delivery |
| `src/components` | Public and admin UI |
| `src/lib/actions` | Validated Server Actions |
| `src/lib/supabase` | Cookie-based server and browser clients |
| `src/lib/data.ts` | Database queries |
| `src/lib/types.ts` | Schema-shaped TypeScript domain types |
| `src/lib/validation.ts` | Zod input schemas |
| `supabase/migrations` | Schema, RLS, private storage bucket, seed data and table grants |

## Editorial workflow

The admin can edit every case-study section, set categories, status and technology tags, reorder projects, manage links and images, and publish or unpublish. Upload authentic project images before publishing. The first image by order becomes the hero image. Empty sections are hidden on case-study pages.

The admin can edit the introduction, about text, interests, skills, tools, education, availability, email and social links under **Site settings**. Contact submissions appear under **Contact messages**.

## Security model

Supabase Row Level Security is enabled on all public tables. Public project and related-record reads are tied to `projects.published`. The `portfolio_admins` table has no client insert/update/delete policy; membership must be granted in the Supabase SQL Editor or another trusted administrative context. Every CMS action calls `requireAdmin()` on the server and RLS independently enforces the database boundary. The `project-media` bucket is private; the image route uses the caller's Supabase session and only serves images allowed by RLS. Contact submissions use a validated Server Action and honeypot field, then a constrained database function; submissions are never publicly readable.

The contact function is callable with the publishable key and has basic database length checks. For high-traffic deployments, put a managed rate limit or bot challenge in front of the contact endpoint.

## Content integrity

Seed data uses only the supplied facts. The three seed records are drafts, with no invented metrics, dates, awards or external links. The schematic on the homepage is a conceptual illustration, not a project screenshot.

For Supabase, Vercel and DNS setup, see [DEPLOYMENT.md](DEPLOYMENT.md).

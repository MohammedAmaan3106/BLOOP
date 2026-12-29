# BLOOP

### See it. Report it. Fix it.

BLOOP is a modern, approachable campus problem reporting and tracking web app built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase** (100% free-tier compatible).

Students can report broken fans, water cooler issues, non-functional projectors, unclean washrooms, damaged lab equipment, Wi-Fi dead zones, and furniture problems — then track every step of resolution with clear timestamps and official administrator updates.

---

## Features

### Student Portal
- **Separate Authentication**: Student registration (`/register`) and login (`/login`) — public signup always assigns the `student` role.
- **Student Dashboard** (`/dashboard`): Summary KPI cards (`Total`, `Pending`, `In Progress`, `Resolved`), recent reports, category distribution chart, and campus updates.
- **Submit a Report** (`/report`): Title, description, 8 categories, campus building & room/spot, priority level, optional photo upload (`JPG`, `PNG`, `WebP`, `GIF` up to 5 MB to Supabase Storage), inline validation, and live card preview.
- **Private Report Tracking** (`/track`): Students only see their **own** submitted reports, with search, status/category filters, sorting, progress timeline, official **Administrator Updates**, and ability to delete their own `Pending` reports.
- **Student Profile** (`/profile`): Editable profile details, report history, notification & display preferences (compact cards, reduce motion), and logout.

### Administrator Console
- **Separate Restricted Login** (`/admin/login`): No public admin registration; admin accounts are provisioned manually via Supabase.
- **Operations Dashboard** (`/admin/dashboard`): View **all** student complaints across campus, KPI metrics, semester trend `AreaChart`, category `PieChart`, search & filters, inline status workflow (`Pending → In Progress → Resolved`), team assignment, official resolution notes (`admin_notes`), timeline update posting, and logout.

### Security Model
- **Role-Based Access Control (RBAC)** enforced in route guards and PostgreSQL **Row Level Security (RLS)** policies.
- Students can **never** access `/admin/dashboard`, view other students' reports, insert fake timeline entries, or modify protected fields (`role`, `status`, `admin_notes`, `assignee`, `upvotes`, `created_at`, `updated_at`).
- Initial `'Pending'` timeline entry is created automatically by a database trigger on report insert.
- Role changes are blocked for all client API callers (`anon` and `authenticated`) and fail closed on `NULL` role settings.

---

## Screenshots

Add screenshots captured from your running app into a `docs/screenshots/` folder and link them here:

| View | Preview |
| --- | --- |
| Landing Page (`/`) | _Add screenshot_ |
| Student Dashboard (`/dashboard`) | _Add screenshot_ |
| Report an Issue (`/report`) | _Add screenshot_ |
| Track My Reports (`/track`) | _Add screenshot_ |
| Admin Console (`/admin/dashboard`) | _Add screenshot_ |

---

## Tech Stack (₹0 / Free Tier)

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4
- **Routing**: React Router DOM
- **Icons & Charts**: Lucide React, Recharts
- **Backend / Auth / Storage**: Supabase (Auth, PostgreSQL with RLS, Storage)
- **Linting**: Oxlint
- **Hosting**: Vercel (Hobby free tier) + Supabase (Free tier)

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase project details:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```
   *(Never commit `.env.local` and never put your `service_role` key in frontend env vars.)*

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Supabase Configuration

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** and execute the complete contents of [`supabase/schema.sql`](supabase/schema.sql).
   This provisions:
   - Tables: `public.users`, `public.reports`, `public.report_timeline`
   - Storage bucket: `report-images` (5 MB max, JPEG/PNG/WebP/GIF allowlist)
   - Security helpers, integrity triggers, and Row Level Security policies
3. **Email confirmation note**: In **Authentication → Sign In / Providers → Email**, if *Confirm email* is enabled, students must click their verification link (or be confirmed manually in **Authentication → Users**) before signing in.

---

## Admin Account Provisioning

Admin accounts **cannot** be registered from the website. Provision them manually:

1. In **Supabase Dashboard → Authentication → Users**, click **Add User**, enter a strong email/password, and check **Auto Confirm User**.
2. Open **SQL Editor** and run:
   ```sql
   UPDATE public.users
   SET role = 'admin',
       name = 'Campus Administrator',
       department = 'Facilities & Operations'
   WHERE email = 'admin@yourcampus.edu';
   ```
3. Sign in at `/admin/login`.

---

## Free Deployment (Vercel Hobby)

1. Push this repository to GitHub (see commands below).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New → Project**.
3. Import your BLOOP repository. Vercel will auto-detect **Vite**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. SPA deep-link routing (`/login`, `/admin/login`, `/dashboard`, `/admin/dashboard`) is already configured via [`vercel.json`](vercel.json).
6. In **Supabase Dashboard → Authentication → URL Configuration**, add your deployed Vercel URL (`https://your-project.vercel.app`) to **Site URL** and **Redirect URLs**.

---

## Known Limitations & Current Scope

To stay strictly transparent about what is implemented vs. deferred:

- **Upvotes are not persisted in Supabase mode**: Students are blocked by RLS/triggers from updating `reports.upvotes`, so clicking the upvote button only toggles temporary local UI state and resets on page reload.
- **Custom profile avatar image uploads are local-only in Supabase mode**: The `public.users` table stores avatar color/emoji preferences, not an uploaded avatar photo URL.
- **Student timeline comments are disabled by security policy**: Only authorized administrators can insert rows into `public.report_timeline`. The initial `'Pending'` row is generated automatically by a database trigger on report submission.
- **Notification & digest toggles are UI preferences only**: No automated email/push notification backend service is connected.
- **Local Demo Auth fallback**: If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are omitted, the app falls back to a clearly labelled `localStorage` demo mode for UI exploration. It does **not** provide real backend security.
- **Bundle size**: Recharts and Supabase are bundled in a single production JS chunk; route-level code splitting can be added later if desired.
- **Monthly trend chart on Admin Dashboard**: Displays sample semester trend data (`MONTHLY_TREND_DATA`) alongside live counts and live category distribution.

---

## Project Structure

```text
├── public/              # Static assets (favicon)
├── src/
│   ├── assets/          # Custom SVG illustrations
│   ├── components/      # Reusable UI components, modals, route guards
│   ├── data/            # Demo seed data & campus announcements
│   ├── hooks/           # Unified Auth + Data store (Supabase & demo fallback)
│   ├── layouts/         # Responsive Student/Admin navigation shell
│   ├── pages/           # All public, student, and admin pages
│   └── utils/           # Types, constants, formatters, Supabase client
├── supabase/
│   └── schema.sql       # Complete database schema, triggers, RLS, storage setup
├── .env.example         # Environment variable template
├── vercel.json          # SPA rewrite rule for free Vercel hosting
└── package.json
```

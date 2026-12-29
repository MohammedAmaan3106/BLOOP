-- =============================================================================
-- BLOOP Campus Problem Reporting Platform — Supabase Database & Security Schema
-- =============================================================================
-- Run this entire script in the Supabase SQL Editor (Project > SQL Editor).
--
-- Security guarantees enforced at the database layer:
--   1. Public registration ALWAYS creates role = 'student'. Any role passed in
--      raw_user_meta_data from the client is ignored.
--   2. Role escalation fails closed: NULL/missing role settings can NEVER
--      bypass protection, and API callers ('authenticated' / 'anon') can never
--      change user roles, id, email, or created_at.
--   3. Students can ONLY read their OWN reports, create Pending reports for
--      themselves, edit ONLY permitted content fields while Pending, and delete
--      their own Pending reports. Protected fields (id, code, student_id,
--      status, admin_notes, assignee, upvotes, created_at, updated_at) cannot
--      be tampered with by students.
--   4. Students can NEVER insert, update, or delete report_timeline entries.
--      The initial 'Pending' entry is created automatically by a database
--      trigger on report insert, and subsequent entries can only be added by
--      authorized admins (public.is_admin()).
--   5. Only authorized admins (public.users.role = 'admin') can read/manage ALL
--      student reports, change statuses, assign teams, and write admin_notes.
--   6. Storage bucket uploads enforce 5 MB size limit, image MIME allowlist,
--      and per-user folder isolation.
-- =============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null unique check (char_length(email) <= 254),
  role text not null default 'student' check (role in ('student', 'admin')),
  department text not null default 'General' check (char_length(department) <= 120),
  academic_year text not null default '1st Year (Freshman)' check (char_length(academic_year) <= 60),
  student_id text not null default '' check (char_length(student_id) <= 40),
  phone text not null default '' check (char_length(phone) <= 40),
  residence text not null default '' check (char_length(residence) <= 120),
  bio text not null default '' check (char_length(bio) <= 500),
  avatar_color text not null default '#7558F5' check (avatar_color ~ '^#[0-9A-Fa-f]{6}$'),
  avatar_emoji text not null default '🚀' check (char_length(avatar_emoji) <= 16),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (char_length(code) between 3 and 32),
  student_id uuid not null references public.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 6 and 120),
  description text not null check (char_length(trim(description)) between 15 and 2000),
  category text not null check (
    category in (
      'Electricity', 'Water', 'Cleanliness', 'Classroom',
      'Laboratory', 'Wi-Fi', 'Furniture', 'Other'
    )
  ),
  building text not null default 'Academic Block A' check (char_length(trim(building)) between 2 and 120),
  location text not null check (char_length(trim(location)) between 2 and 200),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  image_url text check (
    image_url is null
    or (char_length(image_url) <= 2048 and image_url ~ '^https?://')
  ),
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Resolved')),
  admin_notes text not null default '' check (char_length(admin_notes) <= 2000),
  assignee text not null default 'Unassigned' check (char_length(assignee) <= 120),
  upvotes integer not null default 1 check (upvotes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_timeline (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  status text not null check (status in ('Pending', 'In Progress', 'Resolved', 'Note')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null check (char_length(description) <= 2000),
  actor text not null check (char_length(trim(actor)) between 1 and 120),
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_reports_student_id on public.reports(student_id);
create index if not exists idx_reports_status on public.reports(status);
create index if not exists idx_reports_created_at on public.reports(created_at desc);
create index if not exists idx_report_timeline_report_id on public.report_timeline(report_id, created_at);

-- -----------------------------------------------------------------------------
-- 2. Security Helpers & Triggers
-- -----------------------------------------------------------------------------

-- Checks whether the currently authenticated user is an admin in public.users.
-- Fails closed if auth.uid() is NULL.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when auth.uid() is null then false
    else exists (
      select 1
      from public.users
      where id = auth.uid()
        and role = 'admin'
    )
  end;
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Returns true ONLY for trusted server/maintenance DB contexts (service_role
-- or direct SQL Editor postgres/supabase_admin WITHOUT a client JWT role).
-- Fails closed whenever settings are NULL or unexpected.
create or replace function public.is_privileged_db_context()
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select
    coalesce(current_setting('role', true), '') = 'service_role'
    or (
      current_user in ('postgres', 'supabase_admin')
      and coalesce(current_setting('request.jwt.claim.role', true), '') not in ('anon', 'authenticated')
    );
$$;

revoke all on function public.is_privileged_db_context() from public, anon;
grant execute on function public.is_privileged_db_context() to authenticated, service_role;

-- Automatically update reports.updated_at and enforce field-level integrity
-- on every UPDATE (replaces standalone updated_at trigger to avoid ordering bugs).
-- NOTE: Intentionally NOT security definer so current_user reflects the caller.
create or replace function public.enforce_report_integrity()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  -- Immutable identity & creation timestamp fields for all non-service callers
  if not public.is_privileged_db_context() then
    if new.id is distinct from old.id
      or new.code is distinct from old.code
      or new.student_id is distinct from old.student_id
      or new.created_at is distinct from old.created_at then
      raise exception 'Permission denied: report identity and created_at fields are immutable.';
    end if;

    -- Prevent manual spoofing of updated_at
    if new.updated_at is distinct from old.updated_at then
      raise exception 'Permission denied: updated_at is managed automatically by the database.';
    end if;

    -- Students (non-admins) can only edit content fields while status is Pending
    if not public.is_admin() then
      if old.status is distinct from 'Pending' or new.status is distinct from 'Pending' then
        raise exception 'Permission denied: only administrators can change report status or edit non-Pending reports.';
      end if;

      if new.admin_notes is distinct from old.admin_notes
        or new.assignee is distinct from old.assignee
        or new.upvotes is distinct from old.upvotes then
        raise exception 'Permission denied: students cannot modify admin_notes, assignee, or upvotes.';
      end if;
    end if;
  end if;

  -- Authoritative server-generated update timestamp
  new.updated_at := now();
  return new;
end;
$$;

-- Remove superseded standalone trigger/function if upgrading from earlier schema
drop trigger if exists trg_reports_updated_at on public.reports;
drop function if exists public.set_reports_updated_at();

drop trigger if exists trg_enforce_report_integrity on public.reports;
create trigger trg_enforce_report_integrity
  before update on public.reports
  for each row
  execute function public.enforce_report_integrity();

revoke all on function public.enforce_report_integrity() from public, anon, authenticated;

-- Automatically record the initial 'Pending' timeline entry when a report is
-- created. This preserves complete report history without allowing students to
-- insert arbitrary rows into public.report_timeline.
create or replace function public.log_initial_report_timeline()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor text;
begin
  select coalesce(nullif(trim(u.name), ''), 'Student')
  into v_actor
  from public.users u
  where u.id = new.student_id;

  insert into public.report_timeline (
    report_id,
    status,
    title,
    description,
    actor,
    created_at
  )
  values (
    new.id,
    'Pending',
    'Report submitted',
    'Logged in ' || new.building || ' (' || new.location || ').',
    coalesce(v_actor, 'Student'),
    new.created_at
  );

  return new;
end;
$$;

drop trigger if exists trg_log_initial_report_timeline on public.reports;
create trigger trg_log_initial_report_timeline
  after insert on public.reports
  for each row
  execute function public.log_initial_report_timeline();

revoke all on function public.log_initial_report_timeline() from public, anon, authenticated;

-- Automatically provision a STUDENT profile row when a user registers via Supabase Auth.
-- IMPORTANT: Always ignores any frontend-supplied role metadata!
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.users (
    id,
    name,
    email,
    role,
    department,
    academic_year,
    student_id
  )
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'student', -- NEVER trust client metadata for role
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'department'), ''), 'Computer Science & Engineering'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'academic_year'), ''), '1st Year (Freshman)'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'student_id'), ''), 'STU-' || upper(substr(replace(new.id::text, '-', ''), 1, 6)))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Hardened role escalation & immutable user field guard.
-- Fails closed on NULL/missing role settings: only service_role or direct SQL
-- Editor admin context (postgres/supabase_admin with no client JWT) may change
-- user roles. API callers (students AND admins) cannot modify roles, id, email,
-- or created_at.
-- NOTE: Intentionally NOT security definer so current_user reflects the caller.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_role text := coalesce(current_setting('role', true), '');
  v_jwt_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
  v_is_privileged boolean := (
    v_role = 'service_role'
    or (
      current_user in ('postgres', 'supabase_admin')
      and v_jwt_role not in ('anon', 'authenticated')
    )
  );
begin
  -- Block ANY role modification unless executed from a verified privileged DB context
  if new.role is distinct from old.role then
    if not v_is_privileged then
      raise exception 'Permission denied: user roles can only be changed by privileged backend provisioning.';
    end if;
  end if;

  -- Prevent tampering with immutable identity/audit columns from client sessions
  if not v_is_privileged then
    if new.id is distinct from old.id
      or new.email is distinct from old.email
      or new.created_at is distinct from old.created_at then
      raise exception 'Permission denied: id, email, and created_at cannot be modified.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.users;
create trigger trg_prevent_role_escalation
  before update on public.users
  for each row
  execute function public.prevent_role_escalation();

revoke all on function public.prevent_role_escalation() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.reports enable row level security;
alter table public.report_timeline enable row level security;

-- USERS policies
-- Note: No INSERT or DELETE policy exists on public.users. Rows are created
-- exclusively by the on_auth_user_created trigger and removed via auth.users
-- ON DELETE CASCADE.

drop policy if exists "Users read own profile" on public.users;
create policy "Users read own profile"
  on public.users for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users update own profile" on public.users;
create policy "Users update own profile"
  on public.users for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- REPORTS policies

drop policy if exists "Students read own reports or admin reads all" on public.reports;
create policy "Students read own reports or admin reads all"
  on public.reports for select
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "Students insert own pending reports" on public.reports;
create policy "Students insert own pending reports"
  on public.reports for insert
  to authenticated
  with check (
    student_id = auth.uid()
    and status = 'Pending'
    and admin_notes = ''
    and assignee = 'Unassigned'
    and upvotes = 1
  );

drop policy if exists "Admins update any report" on public.reports;
create policy "Admins update any report"
  on public.reports for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Students may only edit permitted content fields (title, description, category,
-- building, location, priority, image_url) while their report is Pending.
-- Protected fields are enforced by the enforce_report_integrity() BEFORE UPDATE
-- trigger to avoid recursive same-table subqueries in WITH CHECK.
drop policy if exists "Students update own pending report content" on public.reports;
create policy "Students update own pending report content"
  on public.reports for update
  to authenticated
  using (student_id = auth.uid() and status = 'Pending')
  with check (
    student_id = auth.uid()
    and status = 'Pending'
  );

drop policy if exists "Students delete own pending report" on public.reports;
create policy "Students delete own pending report"
  on public.reports for delete
  to authenticated
  using (student_id = auth.uid() and status = 'Pending');

-- REPORT_TIMELINE policies
-- Timeline entries are append-only for admins; initial 'Pending' entries are
-- created by the database trigger log_initial_report_timeline().
-- No UPDATE or DELETE policies exist, keeping report history immutable.

drop policy if exists "Timeline visible to report owner or admin" on public.report_timeline;
create policy "Timeline visible to report owner or admin"
  on public.report_timeline for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.reports r
      where r.id = report_id and r.student_id = auth.uid()
    )
  );

drop policy if exists "Timeline insert by report owner or admin" on public.report_timeline;
drop policy if exists "Only admins insert timeline entries" on public.report_timeline;
create policy "Only admins insert timeline entries"
  on public.report_timeline for insert
  to authenticated
  with check (
    public.is_admin()
    and exists (
      select 1 from public.reports r
      where r.id = report_id
    )
  );

-- -----------------------------------------------------------------------------
-- 4. Storage Bucket for Issue Images
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-images',
  'report-images',
  true,
  5242880, -- 5 MB max
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated users upload report images" on storage.objects;
create policy "Authenticated users upload report images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'report-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own report images or admin" on storage.objects;
create policy "Users delete own report images or admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'report-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

drop policy if exists "Public read report images" on storage.objects;
create policy "Public read report images"
  on storage.objects for select
  using (bucket_id = 'report-images');

-- -----------------------------------------------------------------------------
-- 5. Provisioning an Admin Account (RUN MANUALLY — NEVER EXPOSED IN UI)
-- -----------------------------------------------------------------------------
-- Step A: Create the admin user in Supabase Dashboard > Authentication > Users
--         (e.g. email: admin@yourcampus.edu, strong password, Auto Confirm User).
-- Step B: Promote ONLY that verified account to admin by running:
--
--   UPDATE public.users
--   SET role = 'admin',
--       name = 'Campus Administrator',
--       department = 'Facilities & Operations'
--   WHERE email = 'admin@yourcampus.edu';
--
-- Verify:
--   SELECT id, name, email, role FROM public.users WHERE role = 'admin';

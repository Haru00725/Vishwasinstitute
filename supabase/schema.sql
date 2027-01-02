-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

create extension if not exists "pgcrypto";

-- 1. Courses table
create table if not exists public.courses (
  code text primary key,
  title text not null,
  duration text not null,
  topics text not null default '',
  created_at timestamptz not null default now()
);

-- Seed default courses
insert into public.courses (code, title, duration, topics) values
  ('DCA', 'Diploma in Computer Applications', '8 Months', 'Fundamentals, MS Office, Internet, Typing'),
  ('ADCA', 'Advanced Diploma in Computer Applications', '10 Months', 'MS Office, Tally, DTP, Programming Basics'),
  ('Tally Prime', 'Tally Prime', '4 Months', 'Vouchers, Inventory, Accounting, Payroll'),
  ('Tally + GST', 'Tally + GST', '4 Months', 'Tally Prime with GST Billing, Returns & Taxation'),
  ('Basic', 'Basic Computer (Excel, MS Office, PowerPoint)', '3 - 4 Months', 'MS Word, Excel, PowerPoint, Computer Basics')
on conflict (code) do update set
  title = excluded.title,
  duration = excluded.duration,
  topics = excluded.topics;

-- 2. Students & Certificates table
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  certificate_id text unique,
  name text not null,
  relation text not null check (relation in ('S/O', 'D/O')),
  father_name text not null,
  photo text not null default '',
  course text not null references public.courses(code) on update cascade,
  duration text not null,
  batch text not null default '',
  phone text not null default '',
  start_date date not null,
  end_date date,
  issue_date date,
  percentage numeric(5,2),
  grade text,
  status text not null default 'enrolled' check (status in ('enrolled', 'completed', 'revoked')),
  created_at timestamptz not null default now()
);

create index if not exists idx_students_course on public.students(course);
create index if not exists idx_students_status on public.students(status);
create index if not exists idx_students_cert_id on public.students(certificate_id);

-- 3. Row Level Security (RLS)
alter table public.courses enable row level security;
alter table public.students enable row level security;

-- Public can view courses
create policy "Public can read courses"
  on public.courses for select
  using (true);

-- Authenticated staff can manage courses
create policy "Authenticated staff can manage courses"
  on public.courses for all
  to authenticated
  using (true)
  with check (true);

-- Public can verify issued certificates (completed or revoked)
create policy "Public can verify issued certificates"
  on public.students for select
  using (certificate_id is not null and status in ('completed', 'revoked'));

-- Authenticated staff can read and manage all students
create policy "Authenticated staff can manage students"
  on public.students for all
  to authenticated
  using (true)
  with check (true);

-- 4. Storage bucket for student photos
insert into storage.buckets (id, name, public)
values ('student-photos', 'student-photos', true)
on conflict (id) do nothing;

create policy "Public can view student photos"
  on storage.objects for select
  using (bucket_id = 'student-photos');

create policy "Authenticated staff can upload student photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'student-photos');

drop policy if exists "Public can upload request photos" on storage.objects;
create policy "Public can upload request photos"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'student-photos' and name like 'requests/%');

drop policy if exists "Authenticated staff can update student photos" on storage.objects;
create policy "Authenticated staff can update student photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'student-photos');

-- 5. Candidate admission requests table
create table if not exists public.admission_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  relation text not null default 'S/O' check (relation in ('S/O', 'D/O')),
  father_name text not null default '',
  photo text not null default '',
  course text not null references public.courses(code) on update cascade,
  duration text not null,
  batch text not null default 'Morning' check (batch in ('Morning', 'Afternoon')),
  age int not null check (age > 0 and age < 120),
  phone text not null,
  status text not null default 'pending' check (status in ('pending', 'enrolled', 'dismissed')),
  created_at timestamptz not null default now()
);

alter table public.admission_requests add column if not exists photo text not null default '';
alter table public.admission_requests add column if not exists relation text not null default 'S/O';
alter table public.admission_requests add column if not exists father_name text not null default '';
alter table public.admission_requests add column if not exists batch text not null default 'Morning';

create index if not exists idx_requests_status on public.admission_requests(status);

alter table public.admission_requests enable row level security;

drop policy if exists "Public can submit admission requests" on public.admission_requests;
create policy "Public can submit admission requests"
  on public.admission_requests for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated staff can manage admission requests" on public.admission_requests;
create policy "Authenticated staff can manage admission requests"
  on public.admission_requests for all
  to authenticated
  using (true)
  with check (true);

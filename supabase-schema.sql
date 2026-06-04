-- ==========================================
-- WORKFORCE PRO DATABASE SCHEMA
-- ==========================================

-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- Define Roles Type
create type user_role as enum ('worker', 'manager', 'admin');
create type approval_status as enum ('pending', 'approved', 'rejected');
create type document_type as enum ('contract', 'payroll_slip', 'cud', 'medical_certificate', 'training_certificate', 'shift_request', 'accident_report', 'safety_document', 'expense_report', 'other');
create type permission_scope as enum ('open_to_worker', 'team_leader_only', 'manager_only', 'hr_only', 'admin_only', 'company_wide');
create type document_status as enum ('active', 'archived', 'pending');
create type absence_type as enum ('sickness', 'vacation', 'unpaid_leave', 'training', 'family_leave');
create type expense_category as enum ('meals', 'travel', 'tools', 'receipts', 'other');
create type dispute_status as enum ('none', 'pending', 'resolved', 'dismissed');
create type timesheet_source as enum ('personal', 'company', 'payroll');
create type mismatch_type as enum ('missing_minutes', 'missing_hours', 'unpaid_overtime', 'wrong_deduction', 'night_shift_mismatch', 'holiday_premium_missing', 'late_penalty_mismatch', 'unpaid_leave_mismatch', 'sick_day_mismatch', 'holiday_hours_mismatch', 'paid_hours_difference');
create type mismatch_severity as enum ('low', 'medium', 'high');

-- 1. COMPANIES TABLE
create table companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. USERS (PROFILES) TABLE
-- Extends auth.users from Supabase Auth
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role user_role not null default 'worker',
  company_id uuid references companies(id) on delete set null,
  salary_gross numeric(10, 2) default 0.00,
  salary_net numeric(10, 2) default 0.00,
  hourly_rate numeric(10, 2) default 0.00,
  holiday_accrued numeric(5, 1) default 30.0, -- in hours/days depending on preference
  holiday_used numeric(5, 1) default 0.0,
  sickness_used integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. SUBSCRIPTIONS TABLE (Stripe integration)
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  status text not null, -- 'active', 'trialing', 'canceled', etc.
  price_id text not null, -- Stripe Price ID (worker_monthly_49, team_monthly_199, etc.)
  stripe_customer_id text,
  stripe_subscription_id text,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. WORK HOURS TABLE
create table work_hours (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  date date not null,
  planned_hours numeric(4, 2) not null default 8.0,
  actual_hours numeric(4, 2) not null default 0.0,
  overtime_hours numeric(4, 2) not null default 0.0,
  night_hours numeric(4, 2) not null default 0.0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, date)
);

-- 5. ABSENCES TABLE
create table absences (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  type absence_type not null,
  start_date date not null,
  end_date date not null,
  certificate_url text, -- Doctor certificate file path
  status approval_status not null default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  check (start_date <= end_date)
);

-- 6. PAYROLLS TABLE (Busta Paga)
create table payrolls (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  month text not null, -- e.g. "2026-05"
  net_salary numeric(10, 2) not null,
  gross_salary numeric(10, 2) not null,
  overtime_pay numeric(10, 2) default 0.00,
  bonuses numeric(10, 2) default 0.00,
  deductions numeric(10, 2) default 0.00,
  social_security numeric(10, 2) default 0.00,
  file_url text, -- Storage path to payroll PDF
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, month)
);

-- 7. TIME SHEET SHIELD TABLES
create table timesheets_personal (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  source_type timesheet_source not null default 'personal',
  file_url text not null,
  notes text,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheets_company (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  source_type timesheet_source not null default 'company',
  file_url text not null,
  notes text,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  source_type timesheet_source not null,
  date date not null,
  clock_in time,
  clock_out time,
  break_minutes integer default 0,
  total_minutes integer default 0,
  overtime_minutes integer default 0,
  night_minutes integer default 0,
  holiday_minutes integer default 0,
  notes text,
  location text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_comparisons (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  month text not null,
  worker_minutes integer default 0 not null,
  company_minutes integer default 0 not null,
  payroll_minutes integer default 0 not null,
  missing_minutes integer default 0 not null,
  estimated_amount numeric(10, 2) default 0.00 not null,
  unpaid_overtime boolean default false not null,
  wrong_deduction boolean default false not null,
  inconsistent_payroll boolean default false not null,
  missing_documents boolean default false not null,
  repeated_mismatch boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_mismatches (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  comparison_id uuid references timesheet_comparisons(id) on delete cascade not null,
  date date not null,
  mismatch_type mismatch_type not null,
  personal_minutes integer default 0 not null,
  company_minutes integer default 0 not null,
  payroll_minutes integer default 0 not null,
  missing_minutes integer default 0 not null,
  hourly_rate numeric(8, 2) default 0.00 not null,
  estimated_amount numeric(10, 2) default 0.00 not null,
  severity mismatch_severity not null default 'low',
  status text not null default 'open',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_evidence (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  document_type text not null,
  upload_date timestamp with time zone default timezone('utc'::text, now()) not null,
  file_hash text not null,
  file_name text not null,
  file_type text not null,
  notes text,
  version integer default 1 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_disputes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  subject text not null,
  summary text not null,
  language text not null,
  status dispute_status not null default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table timesheet_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  month text not null,
  worker_minutes integer default 0 not null,
  company_minutes integer default 0 not null,
  payroll_minutes integer default 0 not null,
  missing_minutes integer default 0 not null,
  estimated_amount numeric(10, 2) default 0.00 not null,
  protection_score integer default 0 not null,
  dispute_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. CUD DOCUMENTS TABLE
create table cud_documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  year integer not null, -- e.g. 2025
  annual_income numeric(12, 2) not null,
  taxes_paid numeric(12, 2) not null,
  deductions numeric(12, 2) not null,
  file_url text, -- Storage path to CUD PDF
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, year)
);

-- 8. DOCUMENTS TABLE
create table documents (
  id uuid primary key default uuid_generate_v4(),
  uploaded_by uuid references users(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  company_id uuid references companies(id) on delete cascade not null,
  document_name text not null,
  category document_type not null,
  permission_scope permission_scope not null default 'open_to_worker',
  tags text[], -- Array of metadata tags
  file_url text not null,
  file_size bigint not null,
  file_type text not null,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null,
  version integer not null default 1,
  status document_status not null default 'active',
  text_content text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. DOCUMENT VERSIONS TABLE (Version history)
create table document_versions (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade not null,
  version integer not null,
  url text not null,
  updated_by uuid references users(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (document_id, version)
);

-- 10. SHIFTS TABLE (Scheduler)
create table shifts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  date date not null,
  start_time time not null,
  end_time time not null,
  role_required text, -- e.g. "forklift-operator", "assembler", "cleaner"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. SHIFT SWAPS TABLE
create table shift_swaps (
  id uuid primary key default uuid_generate_v4(),
  requester_shift_id uuid references shifts(id) on delete cascade not null,
  target_shift_id uuid references shifts(id) on delete cascade not null,
  status approval_status not null default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 12. OVERTIME REQUESTS TABLE
create table overtime_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  date date not null,
  hours numeric(3, 1) not null,
  reason text,
  status approval_status not null default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 13. EXPENSE REPORTS TABLE
create table expense_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  date date not null,
  amount numeric(8, 2) not null,
  category expense_category not null,
  receipt_url text,
  status approval_status not null default 'pending',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 14. ANNOUNCEMENTS TABLE
create table announcements (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id) on delete cascade not null,
  title text not null,
  content text not null,
  is_policy boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 15. ANNOUNCEMENT READS TABLE
create table announcement_reads (
  id uuid primary key default uuid_generate_v4(),
  announcement_id uuid references announcements(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  read_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (announcement_id, user_id)
);

-- 16. NOTIFICATIONS TABLE
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 17. APPROVALS WORKFLOW WRAPPER TABLE
-- Unified approval tracker for easier manager queues
create table approvals (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id) on delete cascade not null,
  requester_id uuid references users(id) on delete cascade not null,
  type text not null, -- 'holiday', 'shift_swap', 'overtime', 'expense'
  target_id uuid not null, -- References absences.id, shift_swaps.id, overtime_requests.id, or expense_reports.id
  status approval_status not null default 'pending',
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 18. DEDUCTIONS / DISPUTES (For deduct hours feature)
create table deductions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade not null,
  date date not null,
  hours numeric(4, 2) not null default 0.0,
  amount numeric(8, 2) default 0.00,
  reason text not null, -- 'unpaid_leave', 'late_penalty', 'unpaid_break', 'equipment_damage', etc.
  dispute_status dispute_status not null default 'none',
  dispute_note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- ==========================================
-- INDEXING FOR PERFORMANCE
-- ==========================================
create index idx_users_company on users(company_id);
create index idx_work_hours_user_date on work_hours(user_id, date);
create index idx_absences_user on absences(user_id);
create index idx_payrolls_user on payrolls(user_id);
create index idx_shifts_user_date on shifts(user_id, date);
create index idx_approvals_company_status on approvals(company_id, status);
create index idx_notifications_user_unread on notifications(user_id) where is_read = false;
create index idx_documents_company on documents(company_id);
create index idx_documents_user on documents(user_id);
create index idx_documents_search on documents using gin (to_tsvector('english', coalesce(document_name, '') || ' ' || coalesce(text_content, '')));


-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
alter table companies enable row level security;
alter table users enable row level security;
alter table subscriptions enable row level security;
alter table work_hours enable row level security;
alter table absences enable row level security;
alter table payrolls enable row level security;
alter table timesheets_personal enable row level security;
alter table timesheets_company enable row level security;
alter table timesheet_entries enable row level security;
alter table timesheet_comparisons enable row level security;
alter table timesheet_mismatches enable row level security;
alter table timesheet_evidence enable row level security;
alter table timesheet_disputes enable row level security;
alter table timesheet_reports enable row level security;
alter table cud_documents enable row level security;
alter table documents enable row level security;
alter table document_versions enable row level security;
alter table shifts enable row level security;
alter table shift_swaps enable row level security;
alter table overtime_requests enable row level security;

-- DOCUMENTS POLICIES
create policy "select documents" on documents for select using (
  exists(
    select 1 from users u where u.id = auth.uid() and (
      u.role = 'admin' and u.company_id = documents.company_id
      or u.role = 'manager' and u.company_id = documents.company_id and documents.permission_scope in ('open_to_worker','team_leader_only','manager_only','hr_only','company_wide')
      or u.role = 'worker' and (documents.uploaded_by = auth.uid() or documents.permission_scope = 'open_to_worker')
    )
  )
);

create policy "insert documents" on documents for insert with check (
  auth.uid() is not null
);

create policy "delete own documents" on documents for delete using (
  documents.uploaded_by = auth.uid()
);

create policy "select document versions" on document_versions for select using (
  exists(
    select 1 from documents d where d.id = document_versions.document_id and (
      d.uploaded_by = auth.uid()
      or d.permission_scope = 'open_to_worker'
    )
  )
);
alter table expense_reports enable row level security;
alter table announcements enable row level security;
alter table announcement_reads enable row level security;
alter table notifications enable row level security;
alter table approvals enable row level security;
alter table deductions enable row level security;

-- ==========================================
-- ROW LEVEL SECURITY POLICIES
-- ==========================================

-- Companies
create policy "Company members may view company metadata" on companies for select using (
  exists (
    select 1 from users where users.company_id = companies.id and users.id = auth.uid()
  )
);

-- Users
create policy "Users may view own profile" on users for select using (id = auth.uid());
create policy "Managers and admins may view company profiles" on users for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = users.company_id
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may update own profile" on users for update using (id = auth.uid());
create policy "Managers may update worker profiles in same company" on users for update using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = users.company_id
      and auth_user.role = 'manager'
  )
  and users.role = 'worker'
);

-- Subscriptions
create policy "Subscription owners may read subscriptions" on subscriptions for select using (user_id = auth.uid());
create policy "Managers may read company subscriptions" on subscriptions for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = subscriptions.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);

-- Work Hours
create policy "Users may read their own work hours" on work_hours for select using (user_id = auth.uid());
create policy "Managers may read company work hours" on work_hours for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = work_hours.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert own work hours" on work_hours for insert with check (user_id = auth.uid());

-- Absences
create policy "Users may read own absence records" on absences for select using (user_id = auth.uid());
create policy "Managers may read company absences" on absences for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = absences.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may create absence requests" on absences for insert with check (user_id = auth.uid());

-- Payrolls
create policy "Users may read their own payroll records" on payrolls for select using (user_id = auth.uid());
create policy "Managers may read company payrolls" on payrolls for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = payrolls.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert payroll records for themselves" on payrolls for insert with check (user_id = auth.uid());

-- TimeSheet Shield
create policy "Users may read their own personal timesheets" on timesheets_personal for select using (user_id = auth.uid());
create policy "Users may insert their own personal timesheets" on timesheets_personal for insert with check (user_id = auth.uid());
create policy "Users may read company timesheets for their company" on timesheets_company for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = timesheets_company.company_id
  )
);
create policy "Managers may insert company timesheets" on timesheets_company for insert with check (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = timesheets_company.company_id
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may read their own timesheet comparisons" on timesheet_comparisons for select using (user_id = auth.uid());
create policy "Users may read their own timesheet mismatches" on timesheet_mismatches for select using (user_id = auth.uid());
create policy "Users may read their own timesheet evidence" on timesheet_evidence for select using (user_id = auth.uid());
create policy "Users may insert their own timesheet evidence" on timesheet_evidence for insert with check (user_id = auth.uid());
create policy "Users may read their own timesheet disputes" on timesheet_disputes for select using (user_id = auth.uid());
create policy "Users may insert their own timesheet disputes" on timesheet_disputes for insert with check (user_id = auth.uid());
create policy "Users may read their own timesheet reports" on timesheet_reports for select using (user_id = auth.uid());
create policy "Managers may read company timesheet reports" on timesheet_reports for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = timesheet_reports.company_id
      and auth_user.role in ('manager', 'admin')
  )
);

-- CUD Documents
create policy "Users may read own CUD records" on cud_documents for select using (user_id = auth.uid());
create policy "Managers may read company CUD documents" on cud_documents for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = cud_documents.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert their own CUD documents" on cud_documents for insert with check (user_id = auth.uid());

-- Documents
create policy "Company members may read documents within their company" on documents for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = documents.company_id
      and auth_user.role in ('worker', 'manager', 'admin')
  )
);
create policy "Managers may insert documents for their company" on documents for insert using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = documents.company_id
      and auth_user.role in ('manager', 'admin')
  )
);

-- Document Versions
create policy "Users may read document version history when they can read the document" on document_versions for select using (
  exists (
    select 1 from documents
    where documents.id = document_versions.document_id
      and documents.company_id = (
        select company_id from users where users.id = auth.uid()
      )
  )
);

-- Shifts
create policy "Users may read their own shifts" on shifts for select using (user_id = auth.uid());
create policy "Managers may read company shifts" on shifts for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = shifts.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert their own shifts" on shifts for insert with check (user_id = auth.uid());

-- Shift Swaps
create policy "Users may read their own shift swap requests" on shift_swaps for select using (
  exists (
    select 1 from shift_swaps as s where s.id = shift_swaps.id and s.requester_id = auth.uid()
  )
);
create policy "Managers may read company shift swaps" on shift_swaps for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.role in ('manager','admin')
      and auth_user.company_id = (
        select company_id from users where users.id = (select requester_id from shift_swaps where id = shift_swaps.id)
      )
  )
);

-- Overtime Requests
create policy "Users may read own overtime requests" on overtime_requests for select using (user_id = auth.uid());
create policy "Managers may read company overtime requests" on overtime_requests for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = overtime_requests.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may create overtime requests" on overtime_requests for insert with check (user_id = auth.uid());

-- Expense Reports
create policy "Users may read own expenses" on expense_reports for select using (user_id = auth.uid());
create policy "Managers may read company expense reports" on expense_reports for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = expense_reports.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert their own expenses" on expense_reports for insert with check (user_id = auth.uid());

-- Announcements
create policy "Company members may read announcements" on announcements for select using (
  exists (
    select 1 from users where users.id = auth.uid() and users.company_id = announcements.company_id
  )
);
create policy "Managers/Admins may insert announcements" on announcements for insert using (
  exists (
    select 1 from users where users.id = auth.uid() and users.company_id = announcements.company_id and users.role in ('manager','admin')
  )
);

-- Announcement Reads
create policy "Users may read their own announcement receipts" on announcement_reads for select using (user_id = auth.uid());
create policy "Users may insert their own announcement receipts" on announcement_reads for insert with check (user_id = auth.uid());

-- Notifications
create policy "Users may read their own notifications" on notifications for select using (user_id = auth.uid());
create policy "Users may insert their own notifications" on notifications for insert with check (user_id = auth.uid());

-- Approvals
create policy "Requesters may read own approvals" on approvals for select using (requester_id = auth.uid());
create policy "Managers may read company approvals" on approvals for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = approvals.company_id
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert approvals for their own requests" on approvals for insert with check (requester_id = auth.uid());

-- Deductions
create policy "Users may read own deductions" on deductions for select using (user_id = auth.uid());
create policy "Managers may read company deductions" on deductions for select using (
  exists (
    select 1 from users as auth_user
    where auth_user.id = auth.uid()
      and auth_user.company_id = (
        select company_id from users where users.id = deductions.user_id
      )
      and auth_user.role in ('manager', 'admin')
  )
);
create policy "Users may insert own deduction disputes" on deductions for update using (user_id = auth.uid());

-- ==========================================
-- SEED DATA
-- ==========================================

insert into companies (id, name) values
  ('milano-industrial-group-1', 'Milano Industrial Group SpA');

insert into users (id, email, full_name, role, company_id, salary_gross, salary_net, hourly_rate, holiday_accrued, holiday_used, sickness_used)
values
  ('worker-rossi-101', 'worker@workforce.pro', 'Giovanni Rossi', 'worker', 'milano-industrial-group-1', 2850.00, 1980.00, 15.50, 160.0, 48.0, 5),
  ('manager-bianchi-202', 'manager@workforce.pro', 'Marco Bianchi', 'manager', 'milano-industrial-group-1', 4200.00, 2850.00, 24.00, 200.0, 80.0, 2),
  ('admin-neri-303', 'admin@workforce.pro', 'Francesca Neri', 'admin', 'milano-industrial-group-1', 5500.00, 3600.00, 32.00, 240.0, 120.0, 0);

insert into subscriptions (user_id, status, price_id, stripe_customer_id, stripe_subscription_id, expires_at)
values
  ('worker-rossi-101', 'active', 'worker_monthly_49', 'cus_demo_worker', 'sub_demo_worker', timezone('utc'::text, now()) + interval '1 month'),
  ('manager-bianchi-202', 'active', 'team_monthly_199', 'cus_demo_manager', 'sub_demo_manager', timezone('utc'::text, now()) + interval '1 month'),
  ('admin-neri-303', 'active', 'enterprise_monthly_999', 'cus_demo_admin', 'sub_demo_admin', timezone('utc'::text, now()) + interval '1 month');

insert into work_hours (user_id, date, planned_hours, actual_hours, overtime_hours, night_hours)
values
  ('worker-rossi-101', '2026-05-28', 8.00, 8.00, 0.00, 0.00),
  ('worker-rossi-101', '2026-05-29', 8.00, 9.50, 1.50, 0.00),
  ('worker-rossi-101', '2026-05-30', 8.00, 7.50, 0.00, 0.00),
  ('worker-rossi-101', '2026-06-01', 8.00, 8.00, 0.00, 1.50),
  ('worker-rossi-101', '2026-06-02', 8.00, 0.00, 0.00, 0.00);

insert into absences (user_id, type, start_date, end_date, certificate_url, status)
values
  ('worker-rossi-101', 'sickness', '2026-05-10', '2026-05-13', 'sickness_cert_may26.pdf', 'approved'),
  ('worker-rossi-101', 'vacation', '2026-07-15', '2026-07-22', null, 'approved'),
  ('worker-rossi-101', 'sickness', '2026-06-01', '2026-06-02', 'sickness_cert_jun26.pdf', 'pending');

insert into payrolls (user_id, month, net_salary, gross_salary, overtime_pay, bonuses, deductions, social_security, file_url)
values
  ('worker-rossi-101', '2026-05', 2080.00, 2980.00, 280.00, 120.00, 0.00, 298.00, 'busta_paga_2026_05.pdf'),
  ('worker-rossi-101', '2026-04', 1990.00, 2860.00, 150.00, 0.00, 0.00, 286.00, 'busta_paga_2026_04.pdf');

insert into cud_documents (user_id, year, annual_income, taxes_paid, deductions, file_url)
values
  ('worker-rossi-101', 2025, 35800.00, 7600.00, 1800.00, 'cud_rossi_2025.pdf');

insert into documents (user_id, company_id, name, type, tags, url, version, permission_level)
values
  ('worker-rossi-101', 'milano-industrial-group-1', 'Employment_Contract_Rossi.pdf', 'contract', '{contract,rossi,hr}', 'Employment_Contract_Rossi.pdf', 1, 'worker'),
  ('manager-bianchi-202', 'milano-industrial-group-1', 'Milano_Group_Safety_Manual_v2.pdf', 'other', '{safety,policy,all-hands}', 'Milano_Group_Safety_Manual_v2.pdf', 2, 'worker'),
  ('admin-neri-303', 'milano-industrial-group-1', 'Machinery_Operating_Licenses.pdf', 'training_certificate', '{machinery,forklift,license}', 'Machinery_Operating_Licenses.pdf', 1, 'manager');

insert into shifts (user_id, date, start_time, end_time, role_required)
values
  ('worker-rossi-101', '2026-06-08', '08:00', '16:00', 'Assembler Crew A'),
  ('manager-bianchi-202', '2026-06-08', '07:30', '17:00', 'Shift Supervisor');

insert into shift_swaps (requester_shift_id, target_shift_id, status)
values
  ('shift-rossi-101', 'shift-rossi-104', 'pending');

insert into overtime_requests (user_id, date, hours, reason, status)
values
  ('worker-rossi-101', '2026-06-03', 2.00, 'Compacting machine backlog', 'pending');

insert into expense_reports (user_id, date, amount, category, receipt_url, status, notes)
values
  ('worker-rossi-101', '2026-06-02', 48.50, 'tools', 'receipt_boots_jun.jpg', 'pending', 'Premium steel-toed boots replacement'),
  ('worker-rossi-101', '2026-05-15', 145.20, 'travel', 'receipt_travel_may.jpg', 'approved', 'Train ticket to Turin assembly support');

insert into announcements (company_id, title, content, is_policy)
values
  ('milano-industrial-group-1', 'NEW: Hard Hat Area Zone Regulation updates', 'Starting next Monday, Zone D warehouse expansion is officially designated as a Grade-A Hard Hat Zone. Steel-toed boots, protective glasses, and standard issue high-vis vests must be worn at all times. Failure to comply will result in shift suspension.', true),
  ('milano-industrial-group-1', 'Company Picnic & Team Bonding', 'We are excited to host our annual summer company picnic on Saturday, June 20th, at the Ticino River Park! Food, beverages, and team challenges will be provided. Families are welcome.', false);

insert into announcement_reads (announcement_id, user_id)
values
  ((select id from announcements where title like 'NEW:%' limit 1), 'worker-rossi-101');

insert into notifications (user_id, title, message, is_read)
values
  ('worker-rossi-101', 'Expense Report Approved', 'Your expense report of €145.20 for Travel on 2026-05-15 has been approved.', true),
  ('worker-rossi-101', 'New Announcement: Hard Hat Area', 'A mandatory safety policy announcement was posted. Read and acknowledge digital receipt.', false),
  ('worker-rossi-101', 'Shift Change Request Status', 'Your shift swap request for Wednesday, June 5th, is pending manager approval.', false);

insert into approvals (company_id, requester_id, type, target_id, status, note)
values
  ('milano-industrial-group-1', 'worker-rossi-101', 'overtime', 'ot-1', 'pending', 'Overtime Request: 2.0h on 2026-06-03'),
  ('milano-industrial-group-1', 'worker-rossi-101', 'expense', 'exp-2', 'pending', 'Expense: €48.50 (tools) - Premium steel-toed boots replacement');

insert into deductions (user_id, date, hours, amount, reason, dispute_status, dispute_note)
values
  ('worker-rossi-101', '2026-05-11', 0.00, 150.00, 'equipment damage (battery charger)', 'pending', 'The charger was already cracked prior to my shift.'),
  ('worker-rossi-101', '2026-05-20', 1.50, 23.25, 'late arrival penalty', 'none', null);

-- Policies for: users (profiles)
create policy "Users can view their own profile" on users
  for select using (auth.uid() = id);

create policy "Users can update their own profile fields" on users
  for update using (auth.uid() = id);

create policy "Managers can view company profiles" on users
  for select using (
    exists (
      select 1 from users manager 
      where manager.id = auth.uid() 
      and manager.company_id = users.company_id 
      and manager.role in ('manager', 'admin')
    )
  );

-- Policies for: work_hours
create policy "Users can view their own work hours" on work_hours
  for select using (auth.uid() = user_id);

create policy "Users can insert their own work hours" on work_hours
  for insert with check (auth.uid() = user_id);

create policy "Managers can view/manage company work hours" on work_hours
  for all using (
    exists (
      select 1 from users manager 
      where manager.id = auth.uid() 
      and manager.company_id = (select u.company_id from users u where u.id = work_hours.user_id)
      and manager.role in ('manager', 'admin')
    )
  );

-- Policies for: approvals
create policy "Users can view their own approval requests" on approvals
  for select using (auth.uid() = requester_id);

create policy "Managers can manage company approval requests" on approvals
  for all using (
    exists (
      select 1 from users manager 
      where manager.id = auth.uid() 
      and manager.company_id = approvals.company_id
      and manager.role in ('manager', 'admin')
    )
  );

-- Policies for: documents
create policy "Users can view documents matching permission role" on documents
  for select using (
    auth.uid() = user_id or (
      exists (
        select 1 from users reader 
        where reader.id = auth.uid() 
        and reader.company_id = documents.company_id
        and reader.role >= documents.permission_level
      )
    )
  );

create policy "Managers/Admins can upload documents" on documents
  for insert with check (
    exists (
      select 1 from users u 
      where u.id = auth.uid() 
      and u.company_id = documents.company_id 
      and u.role in ('manager', 'admin')
    )
  );

-- (Policies for other tables follow a similar secure context pattern)

# WORKFORCE PRO
> **Complete Industrial Workforce Management Suite**

WORKFORCE PRO is a premium enterprise SaaS dashboard built for factories, logistics centers, warehouse operators, construction crews, and cleaning services. It features a high-fidelity dark-navy/black user interface with bold yellow/gold industrial accents, PWA compliance, role simulators (Worker, Manager, Admin), and full-flow mockups to run out-of-the-box.

---

## Key Tech Stack
- **Framework:** Next.js 14 App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + Custom Industrial glassmorphism classes
- **Database / Auth / Storage:** Supabase (PostgreSQL, Row Level Security, Storage Buckets)
- **Payments:** Stripe Checkout Subscriptions (Individual, Team, Enterprise tiers)
- **Charts / Motion:** Recharts & Framer Motion
- **PWA:** Responsive layouts with bottom navigation & manifest configs

---

## Database Tables & Schema
The database models are fully mapped in `supabase-schema.sql` at the project root:
- `companies`: Milano Industrial Group
- `users`: User profiles extending Supabase auth metadata, role roles (`worker`, `manager`, `admin`), gross/net pay rates
- `subscriptions`: Stripe status maps
- `work_hours`: Track daily planned, actual, overtime, and night premium hours
- `absences`: Sickness leave (INPS medical notes) & vacation bookings
- `payrolls`: Digital paycheck slips (Busta Paga) PDFs and salary audits
- `cud_documents`: Certificazione Unica annual tax statements
- `documents` & `document_versions`: Secure document archive with version history
- `approvals`: Manager queue for shift swaps, vacations, and expense claims
- `shifts` & `shift_swaps`: Week schedules calendar & swap workflow
- `overtime_requests`: Claims for hours worked exceeding 8h/day or 40h/week
- `expense_reports`: Travel ticket, meals, and safety tools reimbursements
- `announcements` & `announcement_reads`: Board notices with digital safety policy acknowledgments
- `notifications`: User notification history logs
- `deductions`: Penalties ledger with union dispute options

---

## Local Development Guide

### 1. Prerequisites
- Node.js 18.x or 20.x
- npm

### 2. Installation
Install project dependencies:
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file at the root:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```
*Note: If these environment variables are missing, the application automatically enters **Demo Mode** with mock data persistent in LocalStorage. You can test all 25 pages, switch roles, upload pay slips, request swaps, approve expenses, and trigger simulated checkouts instantly.*

### 4. Running the Dev Server
Launch Next.js dev server:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## Deployment Guide: Vercel + Supabase

### Supabase Database Setup
1. Create a new project in [Supabase Console](https://supabase.com).
2. Go to **SQL Editor**, paste the contents of `supabase-schema.sql`, and execute it. This initializes all tables, indexes, and Row Level Security (RLS) policies.
3. Under **Authentication > Users**, create your seed manager, worker, and admin accounts.
4. Under **Storage**, create buckets named: `payrolls`, `cuds`, `medical_certificates`, `receipts`, and `company_documents`. Make sure storage policies match RLS restrictions.

### Vercel Deployment
1. Import your GitHub repository to [Vercel](https://vercel.com).
2. In the deployment settings, configure the Environment Variables listed in your `.env.local`.
3. Click **Deploy**. Vercel will bundle the application and host it on your live domain.

### Stripe Webhook Configuration
1. In the Stripe Console, create webhook endpoint routing to `https://your-domain.com/api/stripe/webhook`.
2. Select event types: `checkout.session.completed` and `customer.subscription.deleted`.
3. Copy the signing secret key (`whsec_...`) and configure it under Vercel Environment Variables as `STRIPE_WEBHOOK_SECRET`.

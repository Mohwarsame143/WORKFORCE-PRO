// Seed data for WORKFORCE PRO
// Company: Milano Industrial Group

export interface MockUser {
  id: string;
  email: string;
  full_name: string;
  role: 'worker' | 'manager' | 'admin';
  company_id: string;
  salary_gross: number;
  salary_net: number;
  hourly_rate: number;
  holiday_accrued: number;
  holiday_used: number;
  sickness_used: number;
}

export interface MockCompany {
  id: string;
  name: string;
}

export interface MockWorkHours {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  planned_hours: number;
  actual_hours: number;
  overtime_hours: number;
  night_hours: number;
}

export interface MockAbsence {
  id: string;
  user_id: string;
  type: 'sickness' | 'vacation' | 'unpaid_leave' | 'training' | 'family_leave';
  start_date: string;
  end_date: string;
  certificate_url?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface MockPayroll {
  id: string;
  user_id: string;
  month: string; // YYYY-MM
  net_salary: number;
  gross_salary: number;
  overtime_pay: number;
  bonuses: number;
  deductions: number;
  social_security: number;
  file_url?: string;
}

export interface MockCud {
  id: string;
  user_id: string;
  year: number;
  annual_income: number;
  taxes_paid: number;
  deductions: number;
  file_url?: string;
}

export interface MockDocument {
  id: string;
  user_id: string;
  company_id: string;
  name: string;
  type: 'contract' | 'payroll' | 'cud' | 'medical_certificate' | 'training_certificate' | 'shift_swap' | 'accident_report' | 'other';
  tags: string[];
  url: string;
  version: number;
  permission_level: 'worker' | 'manager' | 'admin';
  created_at: string;
}

export interface MockShift {
  id: string;
  user_id: string;
  date: string;
  start_time: string;
  end_time: string;
  role_required: string;
}

export interface MockShiftSwap {
  id: string;
  requester_shift_id: string;
  target_shift_id: string;
  status: 'pending' | 'approved' | 'rejected';
  requester_id: string;
  requester_name: string;
}

export interface MockOvertimeRequest {
  id: string;
  user_id: string;
  user_name: string;
  date: string;
  hours: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface MockExpense {
  id: string;
  user_id: string;
  user_name: string;
  date: string;
  amount: number;
  category: 'meals' | 'travel' | 'tools' | 'receipts' | 'other';
  receipt_url?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string;
}

export interface MockAnnouncement {
  id: string;
  company_id: string;
  title: string;
  content: string;
  is_policy: boolean;
  created_at: string;
  read_by: string[]; // List of user_ids who read this
}

export interface MockNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface MockDeduction {
  id: string;
  user_id: string;
  date: string;
  hours: number;
  amount: number;
  reason: string;
  dispute_status: 'none' | 'pending' | 'resolved' | 'dismissed';
  dispute_note?: string;
}

export const SEED_COMPANY: MockCompany = {
  id: 'milano-industrial-group-1',
  name: 'Milano Industrial Group SpA',
};

export const SEED_USERS: MockUser[] = [
  {
    id: 'worker-rossi-101',
    email: 'worker@workforce.pro',
    full_name: 'Giovanni Rossi',
    role: 'worker',
    company_id: SEED_COMPANY.id,
    salary_gross: 2850.0,
    salary_net: 1980.0,
    hourly_rate: 15.5,
    holiday_accrued: 160.0, // in hours (20 days)
    holiday_used: 48.0, // in hours
    sickness_used: 5, // in days
  },
  {
    id: 'manager-bianchi-202',
    email: 'manager@workforce.pro',
    full_name: 'Marco Bianchi',
    role: 'manager',
    company_id: SEED_COMPANY.id,
    salary_gross: 4200.0,
    salary_net: 2850.0,
    hourly_rate: 24.0,
    holiday_accrued: 200.0,
    holiday_used: 80.0,
    sickness_used: 2,
  },
  {
    id: 'admin-neri-303',
    email: 'admin@workforce.pro',
    full_name: 'Francesca Neri',
    role: 'admin',
    company_id: SEED_COMPANY.id,
    salary_gross: 5500.0,
    salary_net: 3600.0,
    hourly_rate: 32.0,
    holiday_accrued: 240.0,
    holiday_used: 120.0,
    sickness_used: 0,
  },
];

// Helper to generate work hours for the last 30 days
const generateWorkHours = (): MockWorkHours[] => {
  const hours: MockWorkHours[] = [];
  const start = new Date();
  start.setDate(start.getDate() - 30);
  
  for (let i = 0; i <= 30; i++) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    const dateStr = current.toISOString().split('T')[0];
    const isWeekend = current.getDay() === 0 || current.getDay() === 6;
    
    // Add work hours for worker
    hours.push({
      id: `wh-rossi-${i}`,
      user_id: 'worker-rossi-101',
      date: dateStr,
      planned_hours: isWeekend ? 0 : 8.0,
      actual_hours: isWeekend ? 0 : (Math.random() > 0.08 ? 8.0 : (Math.random() > 0.5 ? 9.5 : 0)), // occasionally did overtime or took off
      overtime_hours: isWeekend ? 0 : (Math.random() > 0.85 ? 1.5 : 0.0),
      night_hours: isWeekend ? 0 : (Math.random() > 0.9 ? 2.0 : 0.0),
    });
  }
  return hours;
};

export const SEED_WORK_HOURS = generateWorkHours();

export const SEED_ABSENCES: MockAbsence[] = [
  {
    id: 'abs-sickness-1',
    user_id: 'worker-rossi-101',
    type: 'sickness',
    start_date: '2026-05-10',
    end_date: '2026-05-13',
    certificate_url: 'sickness_cert_may26.pdf',
    status: 'approved',
  },
  {
    id: 'abs-vacation-1',
    user_id: 'worker-rossi-101',
    type: 'vacation',
    start_date: '2026-07-15',
    end_date: '2026-07-22',
    status: 'approved',
  },
  {
    id: 'abs-sickness-2',
    user_id: 'worker-rossi-101',
    type: 'sickness',
    start_date: '2026-06-01',
    end_date: '2026-06-02',
    certificate_url: 'sickness_cert_jun26.pdf',
    status: 'pending',
  },
  {
    id: 'abs-vacation-pending',
    user_id: 'worker-rossi-101',
    type: 'vacation',
    start_date: '2026-08-10',
    end_date: '2026-08-14',
    status: 'pending',
  },
];

export const SEED_PAYROLLS: MockPayroll[] = [
  {
    id: 'pr-rossi-2025-06',
    user_id: 'worker-rossi-101',
    month: '2025-06',
    net_salary: 1950.00,
    gross_salary: 2800.00,
    overtime_pay: 120.00,
    bonuses: 50.00,
    deductions: 20.00,
    social_security: 280.00,
    file_url: 'busta_paga_2025_06.pdf',
  },
  {
    id: 'pr-rossi-2025-07',
    user_id: 'worker-rossi-101',
    month: '2025-07',
    net_salary: 1980.00,
    gross_salary: 2850.00,
    overtime_pay: 180.00,
    bonuses: 100.00,
    deductions: 0.00,
    social_security: 285.00,
    file_url: 'busta_paga_2025_07.pdf',
  },
  {
    id: 'pr-rossi-2025-08',
    user_id: 'worker-rossi-101',
    month: '2025-08',
    net_salary: 1850.00,
    gross_salary: 2700.00,
    overtime_pay: 0.00,
    bonuses: 0.00,
    deductions: 150.00, // holiday unpaid hours
    social_security: 270.00,
    file_url: 'busta_paga_2025_08.pdf',
  },
  {
    id: 'pr-rossi-2025-09',
    user_id: 'worker-rossi-101',
    month: '2025-09',
    net_salary: 2020.00,
    gross_salary: 2900.00,
    overtime_pay: 220.00,
    bonuses: 50.00,
    deductions: 0.00,
    social_security: 290.00,
    file_url: 'busta_paga_2025_09.pdf',
  },
  {
    id: 'pr-rossi-2025-10',
    user_id: 'worker-rossi-101',
    month: '2025-10',
    net_salary: 1980.00,
    gross_salary: 2850.00,
    overtime_pay: 80.00,
    bonuses: 0.00,
    deductions: 0.00,
    social_security: 285.00,
    file_url: 'busta_paga_2025_10.pdf',
  },
  {
    id: 'pr-rossi-2025-11',
    user_id: 'worker-rossi-101',
    month: '2025-11',
    net_salary: 1960.00,
    gross_salary: 2820.00,
    overtime_pay: 140.00,
    bonuses: 0.00,
    deductions: 40.00, // break penalty
    social_security: 282.00,
    file_url: 'busta_paga_2025_11.pdf',
  },
  {
    id: 'pr-rossi-2025-12',
    user_id: 'worker-rossi-101',
    month: '2025-12',
    net_salary: 2450.00, // 13ma salary
    gross_salary: 3500.00,
    overtime_pay: 50.00,
    bonuses: 500.00, // Christmas Bonus
    deductions: 0.00,
    social_security: 350.00,
    file_url: 'busta_paga_2025_12.pdf',
  },
  {
    id: 'pr-rossi-2026-01',
    user_id: 'worker-rossi-101',
    month: '2026-01',
    net_salary: 1980.00,
    gross_salary: 2850.00,
    overtime_pay: 110.00,
    bonuses: 0.00,
    deductions: 0.00,
    social_security: 285.00,
    file_url: 'busta_paga_2026_01.pdf',
  },
  {
    id: 'pr-rossi-2026-02',
    user_id: 'worker-rossi-101',
    month: '2026-02',
    net_salary: 1960.00,
    gross_salary: 2820.00,
    overtime_pay: 90.00,
    bonuses: 50.00,
    deductions: 0.00,
    social_security: 282.00,
    file_url: 'busta_paga_2026_02.pdf',
  },
  {
    id: 'pr-rossi-2026-03',
    user_id: 'worker-rossi-101',
    month: '2026-03',
    net_salary: 2010.00,
    gross_salary: 2900.00,
    overtime_pay: 200.00,
    bonuses: 0.00,
    deductions: 10.00,
    social_security: 290.00,
    file_url: 'busta_paga_2026_03.pdf',
  },
  {
    id: 'pr-rossi-2026-04',
    user_id: 'worker-rossi-101',
    month: '2026-04',
    net_salary: 1990.00,
    gross_salary: 2860.00,
    overtime_pay: 150.00,
    bonuses: 0.00,
    deductions: 0.00,
    social_security: 286.00,
    file_url: 'busta_paga_2026_04.pdf',
  },
  {
    id: 'pr-rossi-2026-05',
    user_id: 'worker-rossi-101',
    month: '2026-05',
    net_salary: 2080.00,
    gross_salary: 2980.00,
    overtime_pay: 280.00,
    bonuses: 120.00,
    deductions: 0.00,
    social_security: 298.00,
    file_url: 'busta_paga_2026_05.pdf',
  },
];

export const SEED_CUDS: MockCud[] = [
  {
    id: 'cud-rossi-2023',
    user_id: 'worker-rossi-101',
    year: 2023,
    annual_income: 32400.00,
    taxes_paid: 6800.00,
    deductions: 1200.00,
    file_url: 'cud_rossi_2023.pdf',
  },
  {
    id: 'cud-rossi-2024',
    user_id: 'worker-rossi-101',
    year: 2024,
    annual_income: 34200.00,
    taxes_paid: 7200.00,
    deductions: 1500.00,
    file_url: 'cud_rossi_2024.pdf',
  },
  {
    id: 'cud-rossi-2025',
    user_id: 'worker-rossi-101',
    year: 2025,
    annual_income: 35800.00,
    taxes_paid: 7600.00,
    deductions: 1800.00,
    file_url: 'cud_rossi_2025.pdf',
  },
];

export const SEED_DOCUMENTS: MockDocument[] = [
  {
    id: 'doc-contract-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    name: 'Employment_Contract_Rossi.pdf',
    type: 'contract',
    tags: ['contract', 'rossi', 'hr'],
    url: 'Employment_Contract_Rossi.pdf',
    version: 1,
    permission_level: 'worker',
    created_at: '2024-01-15T09:00:00Z',
  },
  {
    id: 'doc-safety-rules',
    user_id: 'manager-bianchi-202',
    company_id: SEED_COMPANY.id,
    name: 'Milano_Group_Safety_Manual_v2.pdf',
    type: 'other',
    tags: ['safety', 'policy', 'all-hands'],
    url: 'Milano_Group_Safety_Manual_v2.pdf',
    version: 2,
    permission_level: 'worker',
    created_at: '2026-03-10T08:30:00Z',
  },
  {
    id: 'doc-machinery-operating',
    user_id: 'admin-neri-303',
    company_id: SEED_COMPANY.id,
    name: 'Machinery_Operating_Licenses.pdf',
    type: 'training_certificate',
    tags: ['machinery', 'forklift', 'license'],
    url: 'Machinery_Operating_Licenses.pdf',
    version: 1,
    permission_level: 'manager',
    created_at: '2025-11-20T14:15:00Z',
  },
];

// Helper to generate shift scheduler details
const generateShifts = (): MockShift[] => {
  const shifts: MockShift[] = [];
  const today = new Date();
  
  // Set start of current week (Monday)
  const monday = new Date(today);
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  monday.setDate(diff);

  const roles = ['Assembler Crew A', 'Logistics Operator', 'Forklift Captain', 'Packer Lead'];
  
  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);
    const dateStr = current.toISOString().split('T')[0];
    
    // Giovanni Rossi's shift
    shifts.push({
      id: `shift-rossi-${i}`,
      user_id: 'worker-rossi-101',
      date: dateStr,
      start_time: '08:00',
      end_time: '16:00',
      role_required: roles[i % roles.length],
    });

    // Marco Bianchi's shift
    shifts.push({
      id: `shift-bianchi-${i}`,
      user_id: 'manager-bianchi-202',
      date: dateStr,
      start_time: '07:30',
      end_time: '17:00',
      role_required: 'Shift Supervisor',
    });
  }

  return shifts;
};

export const SEED_SHIFTS = generateShifts();

export type TimesheetSourceType = 'personal' | 'company' | 'payroll';
export type TimesheetMismatchType =
  | 'missing_minutes'
  | 'missing_hours'
  | 'unpaid_overtime'
  | 'wrong_deduction'
  | 'night_shift_mismatch'
  | 'holiday_premium_missing'
  | 'late_penalty_mismatch'
  | 'unpaid_leave_mismatch'
  | 'sick_day_mismatch'
  | 'holiday_hours_mismatch'
  | 'paid_hours_difference';
export type TimesheetSeverity = 'low' | 'medium' | 'high';

export interface MockTimesheetEntry {
  id: string;
  user_id: string;
  company_id: string;
  source_type: TimesheetSourceType;
  date: string;
  clock_in: string;
  clock_out: string;
  break_minutes: number;
  total_minutes: number;
  overtime_minutes: number;
  night_minutes: number;
  holiday_minutes: number;
  notes: string;
  location: string;
  created_at: string;
}

export interface MockTimesheetComparison {
  id: string;
  user_id: string;
  company_id: string;
  month: string;
  worker_minutes: number;
  company_minutes: number;
  payroll_minutes: number;
  missing_minutes: number;
  estimated_amount: number;
  unpaid_overtime: boolean;
  wrong_deduction: boolean;
  inconsistent_payroll: boolean;
  missing_documents: boolean;
  repeated_mismatch: boolean;
  missing_label: string;
}

export interface MockTimesheetMismatch {
  id: string;
  user_id: string;
  comparison_id: string;
  date: string;
  mismatch_type: TimesheetMismatchType;
  personal_minutes: number;
  company_minutes: number;
  payroll_minutes: number;
  missing_minutes: number;
  hourly_rate: number;
  estimated_amount: number;
  severity: TimesheetSeverity;
  status: 'open' | 'reviewed' | 'escalated';
  created_at: string;
}

export interface MockTimesheetEvidence {
  id: string;
  user_id: string;
  company_id: string;
  document_type: string;
  upload_date: string;
  file_hash: string;
  file_name: string;
  file_type: string;
  notes: string;
  version: number;
}

export interface MockTimesheetDispute {
  id: string;
  user_id: string;
  company_id: string;
  subject: string;
  summary: string;
  language: 'en' | 'it';
  status: 'none' | 'pending' | 'resolved' | 'dismissed';
  created_at: string;
}

export interface MockTimesheetReport {
  id: string;
  user_id: string;
  company_id: string;
  user_name: string;
  company_name: string;
  month: string;
  worker_minutes: number;
  company_minutes: number;
  payroll_minutes: number;
  missing_minutes: number;
  estimated_amount: number;
  protection_score: number;
  mismatch_summary: string[];
  evidence_list: { name: string; type: string; version: number }[];
  dispute_message: string;
}

export const SEED_TIMESHEET_ENTRIES: MockTimesheetEntry[] = [
  {
    id: 'te-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    source_type: 'personal',
    date: '2026-06-01',
    clock_in: '08:00',
    clock_out: '17:00',
    break_minutes: 30,
    total_minutes: 510,
    overtime_minutes: 30,
    night_minutes: 0,
    holiday_minutes: 0,
    notes: 'Handwritten daily summary',
    location: 'Milano Plant',
    created_at: '2026-06-05T09:15:00Z',
  },
  {
    id: 'te-2',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    source_type: 'company',
    date: '2026-06-01',
    clock_in: '08:00',
    clock_out: '16:45',
    break_minutes: 45,
    total_minutes: 495,
    overtime_minutes: 0,
    night_minutes: 0,
    holiday_minutes: 0,
    notes: 'Official attendance report',
    location: 'Milano Plant',
    created_at: '2026-06-06T08:40:00Z',
  },
  {
    id: 'te-3',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    source_type: 'payroll',
    date: '2026-06-01',
    clock_in: '08:00',
    clock_out: '16:30',
    break_minutes: 45,
    total_minutes: 465,
    overtime_minutes: 0,
    night_minutes: 0,
    holiday_minutes: 0,
    notes: 'Payroll slip hours allocation',
    location: 'Payroll summary',
    created_at: '2026-06-07T10:00:00Z',
  },
];

export const SEED_TIMESHEET_COMPARISONS: MockTimesheetComparison[] = [
  {
    id: 'tc-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    month: '2026-06',
    worker_minutes: 4320,
    company_minutes: 4260,
    payroll_minutes: 4230,
    missing_minutes: 90,
    estimated_amount: 47.75,
    unpaid_overtime: true,
    wrong_deduction: true,
    inconsistent_payroll: true,
    missing_documents: false,
    repeated_mismatch: false,
    missing_label: 'time difference and underpaid overtime',
  },
];

export const SEED_TIMESHEET_MISMATCHES: MockTimesheetMismatch[] = [
  {
    id: 'tm-1',
    user_id: 'worker-rossi-101',
    comparison_id: 'tc-1',
    date: '2026-06-01',
    mismatch_type: 'missing_minutes',
    personal_minutes: 510,
    company_minutes: 495,
    payroll_minutes: 465,
    missing_minutes: 45,
    hourly_rate: 15.5,
    estimated_amount: 11.63,
    severity: 'medium',
    status: 'open',
    created_at: '2026-06-08T12:30:00Z',
  },
  {
    id: 'tm-2',
    user_id: 'worker-rossi-101',
    comparison_id: 'tc-1',
    date: '2026-06-03',
    mismatch_type: 'unpaid_overtime',
    personal_minutes: 570,
    company_minutes: 540,
    payroll_minutes: 540,
    missing_minutes: 30,
    hourly_rate: 15.5,
    estimated_amount: 7.75,
    severity: 'high',
    status: 'escalated',
    created_at: '2026-06-08T12:35:00Z',
  },
  {
    id: 'tm-3',
    user_id: 'worker-rossi-101',
    comparison_id: 'tc-1',
    date: '2026-06-05',
    mismatch_type: 'wrong_deduction',
    personal_minutes: 480,
    company_minutes: 450,
    payroll_minutes: 450,
    missing_minutes: 30,
    hourly_rate: 15.5,
    estimated_amount: 7.75,
    severity: 'medium',
    status: 'reviewed',
    created_at: '2026-06-08T12:40:00Z',
  },
];

export const SEED_TIMESHEET_EVIDENCE: MockTimesheetEvidence[] = [
  {
    id: 'tevd-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    document_type: 'personal_timesheet',
    upload_date: '2026-06-08T08:20:00Z',
    file_hash: 'ts-1a2b3c4d',
    file_name: 'Handwritten_Timesheet_June.pdf',
    file_type: 'pdf',
    notes: 'Personal handwritten daily log',
    version: 1,
  },
  {
    id: 'tevd-2',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    document_type: 'company_timesheet',
    upload_date: '2026-06-08T08:45:00Z',
    file_hash: 'ts-2b3c4d5e',
    file_name: 'Official_Attendance_Report_June.xlsx',
    file_type: 'xlsx',
    notes: 'Company attendance export',
    version: 1,
  },
  {
    id: 'tevd-3',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    document_type: 'payroll_slip',
    upload_date: '2026-06-08T09:10:00Z',
    file_hash: 'ts-3c4d5e6f',
    file_name: 'BustaPaga_Giugno_2026.pdf',
    file_type: 'pdf',
    notes: 'Payroll slip for June 2026',
    version: 1,
  },
];

export const SEED_TIMESHEET_DISPUTES: MockTimesheetDispute[] = [
  {
    id: 'td-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    subject: 'Review time difference on June 1',
    summary: 'A possible missing 45-minute difference was found between handwritten and payroll records.',
    language: 'it',
    status: 'pending',
    created_at: '2026-06-09T10:05:00Z',
  },
  {
    id: 'td-2',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    subject: 'Overtime hours are not included correctly',
    summary: 'The payroll slip does not match overtime recorded in the personal timesheet.',
    language: 'en',
    status: 'pending',
    created_at: '2026-06-09T11:20:00Z',
  },
];

export const SEED_TIMESHEET_REPORTS: MockTimesheetReport[] = [
  {
    id: 'tr-1',
    user_id: 'worker-rossi-101',
    company_id: SEED_COMPANY.id,
    user_name: 'Giovanni Rossi',
    company_name: 'Milano Industrial Group SpA',
    month: 'June 2026',
    worker_minutes: 4320,
    company_minutes: 4260,
    payroll_minutes: 4230,
    missing_minutes: 90,
    estimated_amount: 47.75,
    protection_score: 82,
    mismatch_summary: [
      '45 minutes missing on June 1',
      '30 minutes unpaid overtime on June 3',
      '30 minutes wrong break deduction on June 5',
    ],
    evidence_list: [
      { name: 'Handwritten_Timesheet_June.pdf', type: 'Personal timesheet', version: 1 },
      { name: 'Official_Attendance_Report_June.xlsx', type: 'Company attendance', version: 1 },
      { name: 'BustaPaga_Giugno_2026.pdf', type: 'Payroll slip', version: 1 },
    ],
    dispute_message: 'Please verify the identified time difference and confirm whether payroll included the missing minutes and overtime correctly. I have attached the timesheet and payroll evidence for review.',
  },
];

export const SEED_SHIFT_SWAPS: MockShiftSwap[] = [
  {
    id: 'swap-1',
    requester_shift_id: `shift-rossi-2`, // Wednesday shift
    target_shift_id: 'shift-placeholder-wednesday-night',
    status: 'pending',
    requester_id: 'worker-rossi-101',
    requester_name: 'Giovanni Rossi',
  },
];

export const SEED_OVERTIME_REQUESTS: MockOvertimeRequest[] = [
  {
    id: 'ot-1',
    user_id: 'worker-rossi-101',
    user_name: 'Giovanni Rossi',
    date: '2026-06-03',
    hours: 2.0,
    reason: 'Compacting machine breakdown backlog clearance',
    status: 'pending',
  },
  {
    id: 'ot-2',
    user_id: 'worker-rossi-101',
    user_name: 'Giovanni Rossi',
    date: '2026-05-28',
    hours: 1.5,
    reason: 'Assembly Line B overtime due to cargo delay',
    status: 'approved',
  },
];

export const SEED_EXPENSES: MockExpense[] = [
  {
    id: 'exp-1',
    user_id: 'worker-rossi-101',
    user_name: 'Giovanni Rossi',
    date: '2026-05-15',
    amount: 145.20,
    category: 'travel',
    receipt_url: 'receipt_travel_may.jpg',
    status: 'approved',
    notes: 'Train ticket to Turin assembly unit client support',
  },
  {
    id: 'exp-2',
    user_id: 'worker-rossi-101',
    user_name: 'Giovanni Rossi',
    date: '2026-06-02',
    amount: 48.50,
    category: 'tools',
    receipt_url: 'receipt_boots_jun.jpg',
    status: 'pending',
    notes: 'Premium steel-toed boots replacement reimbursement',
  },
];

export const SEED_ANNOUNCEMENTS: MockAnnouncement[] = [
  {
    id: 'ann-safety-1',
    company_id: SEED_COMPANY.id,
    title: 'NEW: Hard Hat Area Zone Regulation updates',
    content: 'Starting next Monday, Zone D warehouse expansion is officially designated as a Grade-A Hard Hat Zone. Steel-toed boots, protective glasses, and standard issue high-vis vests must be worn at all times. Failure to comply will result in shift suspension.',
    is_policy: true,
    created_at: '2026-06-01T07:00:00Z',
    read_by: ['worker-rossi-101', 'manager-bianchi-202'],
  },
  {
    id: 'ann-policy-2',
    company_id: SEED_COMPANY.id,
    title: 'Company Picnic & Team Bonding - Milano Industrial Group',
    content: 'We are excited to host our annual summer company picnic on Saturday, June 20th, at the Ticino River Park! Food, beverages, and team challenges will be provided. Families are welcome. Please RSVP in the calendar section by June 12th.',
    is_policy: false,
    created_at: '2026-05-25T10:00:00Z',
    read_by: ['manager-bianchi-202', 'admin-neri-303'],
  },
];

export const SEED_NOTIFICATIONS: MockNotification[] = [
  {
    id: 'notif-1',
    user_id: 'worker-rossi-101',
    title: 'Expense Report Approved',
    message: 'Your expense report of €145.20 for Travel on 2026-05-15 has been approved.',
    is_read: true,
    created_at: '2026-05-18T10:00:00Z',
  },
  {
    id: 'notif-2',
    user_id: 'worker-rossi-101',
    title: 'New Announcement: Hard Hat Area',
    message: 'A mandatory safety policy announcement was posted. Read and acknowledge digital receipt.',
    is_read: false,
    created_at: '2026-06-01T07:05:00Z',
  },
  {
    id: 'notif-3',
    user_id: 'worker-rossi-101',
    title: 'Shift Change Request Status',
    message: 'Your shift swap request for Wednesday, June 5th, is pending manager approval.',
    is_read: false,
    created_at: '2026-06-03T09:12:00Z',
  },
];

export const SEED_DEDUCTIONS: MockDeduction[] = [
  {
    id: 'ded-1',
    user_id: 'worker-rossi-101',
    date: '2026-05-11',
    hours: 0,
    amount: 150.00,
    reason: 'Forklift battery charger case physical damage (accidental)',
    dispute_status: 'pending',
    dispute_note: 'The charger was already cracked prior to my shift. I noted this in the shift handover log, but the charge was applied anyway.',
  },
  {
    id: 'ded-2',
    user_id: 'worker-rossi-101',
    date: '2026-05-20',
    hours: 1.5,
    amount: 23.25,
    reason: 'Late arrival - 90 minutes check-in penalty',
    dispute_status: 'none',
  },
];

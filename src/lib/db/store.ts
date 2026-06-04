import {
  MockUser,
  MockCompany,
  MockWorkHours,
  MockAbsence,
  MockPayroll,
  MockCud,
  MockDocument,
  MockShift,
  MockShiftSwap,
  MockOvertimeRequest,
  MockExpense,
  MockAnnouncement,
  MockNotification,
  MockDeduction,
  SEED_COMPANY,
  SEED_USERS,
  SEED_WORK_HOURS,
  SEED_ABSENCES,
  SEED_PAYROLLS,
  SEED_CUDS,
  SEED_DOCUMENTS,
  SEED_SHIFTS,
  SEED_SHIFT_SWAPS,
  SEED_OVERTIME_REQUESTS,
  SEED_EXPENSES,
  SEED_ANNOUNCEMENTS,
  SEED_NOTIFICATIONS,
  SEED_DEDUCTIONS
} from './mockData';

// Helper to determine if running in client browser
const isClient = typeof window !== 'undefined';

const getStorageItem = <T>(key: string, defaultValue: T): T => {
  if (!isClient) return defaultValue;
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultValue;
};

const setStorageItem = <T>(key: string, value: T): void => {
  if (isClient) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

export class WorkforceStore {
  // Initialize from storage or seed data
  private static getInitialUsers() { return getStorageItem<MockUser[]>('wf_users', SEED_USERS); }
  private static getInitialCompany() { return getStorageItem<MockCompany>('wf_company', SEED_COMPANY); }
  private static getInitialWorkHours() { return getStorageItem<MockWorkHours[]>('wf_work_hours', SEED_WORK_HOURS); }
  private static getInitialAbsences() { return getStorageItem<MockAbsence[]>('wf_absences', SEED_ABSENCES); }
  private static getInitialPayrolls() { return getStorageItem<MockPayroll[]>('wf_payrolls', SEED_PAYROLLS); }
  private static getInitialCuds() { return getStorageItem<MockCud[]>('wf_cuds', SEED_CUDS); }
  private static getInitialDocuments() { return getStorageItem<MockDocument[]>('wf_documents', SEED_DOCUMENTS); }
  private static getInitialShifts() { return getStorageItem<MockShift[]>('wf_shifts', SEED_SHIFTS); }
  private static getInitialShiftSwaps() { return getStorageItem<MockShiftSwap[]>('wf_shift_swaps', SEED_SHIFT_SWAPS); }
  private static getInitialOvertimeRequests() { return getStorageItem<MockOvertimeRequest[]>('wf_overtime_requests', SEED_OVERTIME_REQUESTS); }
  private static getInitialExpenses() { return getStorageItem<MockExpense[]>('wf_expenses', SEED_EXPENSES); }
  private static getInitialAnnouncements() { return getStorageItem<MockAnnouncement[]>('wf_announcements', SEED_ANNOUNCEMENTS); }
  private static getInitialNotifications() { return getStorageItem<MockNotification[]>('wf_notifications', SEED_NOTIFICATIONS); }
  private static getInitialDeductions() { return getStorageItem<MockDeduction[]>('wf_deductions', SEED_DEDUCTIONS); }
  
  // Active Simulated Login User
  public static getActiveUser(): MockUser {
    const users = this.getInitialUsers();
    const activeUserId = getStorageItem<string>('wf_active_user_id', 'worker-rossi-101');
    return users.find(u => u.id === activeUserId) || users[0];
  }

  public static setActiveUser(userId: string): void {
    setStorageItem('wf_active_user_id', userId);
    // Dispatch storage event to trigger component updates
    if (isClient) {
      window.dispatchEvent(new Event('storage'));
    }
  }

  // --- Users Queries ---
  public static getUsers(): MockUser[] {
    return this.getInitialUsers();
  }

  public static getUser(id: string): MockUser | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  public static updateUser(updatedUser: MockUser): void {
    const users = this.getUsers().map(u => u.id === updatedUser.id ? updatedUser : u);
    setStorageItem('wf_users', users);
  }

  // --- Work Hours ---
  public static getWorkHours(userId: string): MockWorkHours[] {
    return this.getInitialWorkHours().filter(w => w.user_id === userId);
  }

  public static getAllWorkHours(): MockWorkHours[] {
    return this.getInitialWorkHours();
  }

  public static addWorkHours(hours: MockWorkHours): void {
    const all = this.getInitialWorkHours();
    all.push(hours);
    setStorageItem('wf_work_hours', all);
  }

  // --- Absences / Sickness ---
  public static getAbsences(userId: string): MockAbsence[] {
    return this.getInitialAbsences().filter(a => a.user_id === userId);
  }

  public static getAllAbsences(): MockAbsence[] {
    return this.getInitialAbsences();
  }

  public static addAbsence(absence: Omit<MockAbsence, 'id'>): MockAbsence {
    const all = this.getInitialAbsences();
    const newAbsence: MockAbsence = { ...absence, id: `abs-${Date.now()}` };
    all.push(newAbsence);
    setStorageItem('wf_absences', all);
    
    // Auto-create approval queue item
    this.addApproval({
      company_id: SEED_COMPANY.id,
      requester_id: absence.user_id,
      type: 'holiday',
      target_id: newAbsence.id,
      status: absence.status,
      note: `${absence.type.toUpperCase()} Request: ${absence.start_date} to ${absence.end_date}`,
    });

    return newAbsence;
  }

  public static updateAbsenceStatus(id: string, status: 'approved' | 'rejected'): void {
    const all = this.getInitialAbsences().map(a => a.id === id ? { ...a, status } : a);
    setStorageItem('wf_absences', all);

    // If approved and type was vacation, deduct vacation hours
    if (status === 'approved') {
      const absence = all.find(a => a.id === id);
      if (absence && absence.type === 'vacation') {
        const user = this.getUser(absence.user_id);
        if (user) {
          // Calculate vacation days (simple count)
          const start = new Date(absence.start_date);
          const end = new Date(absence.end_date);
          const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
          const diffHours = diffDays * 8; // 8 hours per day
          user.holiday_used += diffHours;
          this.updateUser(user);
        }
      } else if (absence && absence.type === 'sickness') {
        const user = this.getUser(absence.user_id);
        if (user) {
          const start = new Date(absence.start_date);
          const end = new Date(absence.end_date);
          const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
          user.sickness_used += diffDays;
          this.updateUser(user);
        }
      }
    }
  }

  // --- Payrolls (Busta Paga) ---
  public static getPayrolls(userId: string): MockPayroll[] {
    return this.getInitialPayrolls().filter(p => p.user_id === userId);
  }

  public static addPayroll(payroll: Omit<MockPayroll, 'id'>): void {
    const all = this.getInitialPayrolls();
    all.push({ ...payroll, id: `pr-${Date.now()}` });
    setStorageItem('wf_payrolls', all);
  }

  // --- CUDs ---
  public static getCuds(userId: string): MockCud[] {
    return this.getInitialCuds().filter(c => c.user_id === userId);
  }

  public static addCud(cud: Omit<MockCud, 'id'>): void {
    const all = this.getInitialCuds();
    all.push({ ...cud, id: `cud-${Date.now()}` });
    setStorageItem('wf_cuds', all);
  }

  // --- Documents ---
  public static getDocuments(): MockDocument[] {
    return this.getInitialDocuments();
  }

  public static addDocument(doc: Omit<MockDocument, 'id' | 'created_at'>): void {
    const all = this.getInitialDocuments();
    all.push({
      ...doc,
      id: `doc-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    setStorageItem('wf_documents', all);
  }

  // --- Shifts & Swaps ---
  public static getShifts(userId: string): MockShift[] {
    return this.getInitialShifts().filter(s => s.user_id === userId);
  }

  public static getAllShifts(): MockShift[] {
    return this.getInitialShifts();
  }

  public static addShiftSwap(swap: Omit<MockShiftSwap, 'id' | 'status'>): void {
    const all = this.getInitialShiftSwaps();
    const newSwap: MockShiftSwap = {
      ...swap,
      id: `swap-${Date.now()}`,
      status: 'pending',
    };
    all.push(newSwap);
    setStorageItem('wf_shift_swaps', all);

    // Auto-create approval queue item
    this.addApproval({
      company_id: SEED_COMPANY.id,
      requester_id: swap.requester_id,
      type: 'shift_swap',
      target_id: newSwap.id,
      status: 'pending',
      note: `Shift Swap requested by ${swap.requester_name}`,
    });
  }

  public static getShiftSwaps(): MockShiftSwap[] {
    return this.getInitialShiftSwaps();
  }

  public static updateShiftSwapStatus(id: string, status: 'approved' | 'rejected'): void {
    const all = this.getInitialShiftSwaps().map(s => s.id === id ? { ...s, status } : s);
    setStorageItem('wf_shift_swaps', all);
  }

  // --- Overtime Requests ---
  public static getOvertimeRequests(userId: string): MockOvertimeRequest[] {
    return this.getInitialOvertimeRequests().filter(o => o.user_id === userId);
  }

  public static getAllOvertimeRequests(): MockOvertimeRequest[] {
    return this.getInitialOvertimeRequests();
  }

  public static addOvertimeRequest(req: Omit<MockOvertimeRequest, 'id' | 'status'>): void {
    const all = this.getInitialOvertimeRequests();
    const newReq: MockOvertimeRequest = { ...req, id: `ot-${Date.now()}`, status: 'pending' };
    all.push(newReq);
    setStorageItem('wf_overtime_requests', all);

    // Auto-create approval queue item
    this.addApproval({
      company_id: SEED_COMPANY.id,
      requester_id: req.user_id,
      type: 'overtime',
      target_id: newReq.id,
      status: 'pending',
      note: `Overtime Request: ${req.hours}h on ${req.date}`,
    });
  }

  public static updateOvertimeStatus(id: string, status: 'approved' | 'rejected'): void {
    const all = this.getInitialOvertimeRequests().map(o => o.id === id ? { ...o, status } : o);
    setStorageItem('wf_overtime_requests', all);
  }

  // --- Expense Reports ---
  public static getExpenses(userId: string): MockExpense[] {
    return this.getInitialExpenses().filter(e => e.user_id === userId);
  }

  public static getAllExpenses(): MockExpense[] {
    return this.getInitialExpenses();
  }

  public static addExpense(exp: Omit<MockExpense, 'id' | 'status'>): void {
    const all = this.getInitialExpenses();
    const newExp: MockExpense = { ...exp, id: `exp-${Date.now()}`, status: 'pending' };
    all.push(newExp);
    setStorageItem('wf_expenses', all);

    // Auto-create approval queue item
    this.addApproval({
      company_id: SEED_COMPANY.id,
      requester_id: exp.user_id,
      type: 'expense',
      target_id: newExp.id,
      status: 'pending',
      note: `Expense: €${exp.amount.toFixed(2)} (${exp.category}) - ${exp.notes}`,
    });
  }

  public static updateExpenseStatus(id: string, status: 'approved' | 'rejected'): void {
    const all = this.getInitialExpenses().map(e => e.id === id ? { ...e, status } : e);
    setStorageItem('wf_expenses', all);
  }

  // --- Announcements ---
  public static getAnnouncements(): MockAnnouncement[] {
    return this.getInitialAnnouncements();
  }

  public static readAnnouncement(announcementId: string, userId: string): void {
    const all = this.getInitialAnnouncements().map(a => {
      if (a.id === announcementId) {
        if (!a.read_by.includes(userId)) {
          return { ...a, read_by: [...a.read_by, userId] };
        }
      }
      return a;
    });
    setStorageItem('wf_announcements', all);
  }

  // --- Deductions & Disputes ---
  public static getDeductions(userId: string): MockDeduction[] {
    return this.getInitialDeductions().filter(d => d.user_id === userId);
  }

  public static getAllDeductions(): MockDeduction[] {
    return this.getInitialDeductions();
  }

  public static disputeDeduction(id: string, note: string): void {
    const all = this.getInitialDeductions().map(d => 
      d.id === id ? { ...d, dispute_status: 'pending' as const, dispute_note: note } : d
    );
    setStorageItem('wf_deductions', all);
  }

  public static resolveDeduction(id: string, status: 'resolved' | 'dismissed'): void {
    const all = this.getInitialDeductions().map(d => 
      d.id === id ? { ...d, dispute_status: status } : d
    );
    setStorageItem('wf_deductions', all);
  }

  // --- Unified Approvals Workflow System (Manager overview) ---
  public static getApprovals(): any[] {
    return getStorageItem<any[]>('wf_approvals_list', this.buildInitialApprovalsList());
  }

  private static buildInitialApprovalsList() {
    const approvals: any[] = [];
    
    // Add absences
    this.getInitialAbsences().forEach(a => {
      const u = SEED_USERS.find(x => x.id === a.user_id);
      approvals.push({
        id: `app-abs-${a.id}`,
        company_id: SEED_COMPANY.id,
        requester_id: a.user_id,
        requester_name: u?.full_name || 'Giovanni Rossi',
        type: 'holiday',
        target_id: a.id,
        status: a.status,
        note: `${a.type.toUpperCase()} Request: ${a.start_date} to ${a.end_date}`,
        created_at: new Date().toISOString(),
      });
    });

    // Add shift swaps
    this.getInitialShiftSwaps().forEach(s => {
      approvals.push({
        id: `app-swap-${s.id}`,
        company_id: SEED_COMPANY.id,
        requester_id: s.requester_id,
        requester_name: s.requester_name,
        type: 'shift_swap',
        target_id: s.id,
        status: s.status,
        note: `Shift Swap Request`,
        created_at: new Date().toISOString(),
      });
    });

    // Add overtime
    this.getInitialOvertimeRequests().forEach(o => {
      approvals.push({
        id: `app-ot-${o.id}`,
        company_id: SEED_COMPANY.id,
        requester_id: o.user_id,
        requester_name: o.user_name,
        type: 'overtime',
        target_id: o.id,
        status: o.status,
        note: `Overtime Request: ${o.hours} hours on ${o.date} (${o.reason})`,
        created_at: new Date().toISOString(),
      });
    });

    // Add expenses
    this.getInitialExpenses().forEach(e => {
      approvals.push({
        id: `app-exp-${e.id}`,
        company_id: SEED_COMPANY.id,
        requester_id: e.user_id,
        requester_name: e.user_name,
        type: 'expense',
        target_id: e.id,
        status: e.status,
        note: `Expense: €${e.amount.toFixed(2)} - ${e.notes}`,
        created_at: new Date().toISOString(),
      });
    });

    return approvals;
  }

  public static addApproval(app: any): void {
    const all = this.getApprovals();
    all.push({
      ...app,
      id: `app-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    setStorageItem('wf_approvals_list', all);
  }

  public static updateApprovalStatus(id: string, status: 'approved' | 'rejected'): void {
    // 1. Update the approval item itself
    const allApprovals = this.getApprovals().map(app => 
      app.id === id ? { ...app, status } : app
    );
    setStorageItem('wf_approvals_list', allApprovals);

    // 2. Sync to the respective target entity
    const appItem = allApprovals.find(app => app.id === id);
    if (!appItem) return;

    const targetId = appItem.target_id;
    if (appItem.type === 'holiday') {
      this.updateAbsenceStatus(targetId, status);
    } else if (appItem.type === 'shift_swap') {
      this.updateShiftSwapStatus(targetId, status);
    } else if (appItem.type === 'overtime') {
      this.updateOvertimeStatus(targetId, status);
    } else if (appItem.type === 'expense') {
      this.updateExpenseStatus(targetId, status);
    }

    // 3. Create a notification for the requester
    this.addNotification({
      user_id: appItem.requester_id,
      title: `${appItem.type.replace('_', ' ').toUpperCase()} request ${status}`,
      message: `Your request for ${appItem.note} has been ${status} by the manager.`,
      is_read: false,
    });
  }

  // --- Notifications ---
  public static getNotifications(userId: string): MockNotification[] {
    return this.getInitialNotifications()
      .filter(n => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public static addNotification(notif: Omit<MockNotification, 'id' | 'created_at'>): void {
    const all = this.getInitialNotifications();
    all.push({
      ...notif,
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    setStorageItem('wf_notifications', all);
  }

  public static markNotificationRead(id: string): void {
    const all = this.getInitialNotifications().map(n => 
      n.id === id ? { ...n, is_read: true } : n
    );
    setStorageItem('wf_notifications', all);
  }

  public static clearAllNotifications(userId: string): void {
    const all = this.getInitialNotifications().map(n => 
      n.user_id === userId ? { ...n, is_read: true } : n
    );
    setStorageItem('wf_notifications', all);
  }
}

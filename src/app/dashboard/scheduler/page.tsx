"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockShift, MockUser } from "@/lib/db/mockData";
import { Calendar as CalendarIcon, Clock, Users, ArrowRightLeft, Plus, CheckCircle2, ChevronLeft, ChevronRight, Inbox } from "lucide-react";

export default function ShiftSchedulerPage() {
  const [shifts, setShifts] = useState<MockShift[]>([]);
  const [teamShifts, setTeamShifts] = useState<MockShift[]>([]);
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [users, setUsers] = useState<MockUser[]>([]);
  
  // Weekly calendar navigation
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(new Date());

  // Rota creation state (Manager)
  const [isAddShiftOpen, setIsAddShiftOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const [shiftDate, setShiftDate] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("16:00");
  const [shiftRole, setShiftRole] = useState("Logistics Operator");

  // Swap Request state (Worker)
  const [isSwapOpen, setIsSwapOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<MockShift | null>(null);
  const [swapReason, setSwapReason] = useState("");

  const refreshShifts = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    setUsers(WorkforceStore.getUsers());

    // Load shifts
    if (user.role === "worker") {
      setShifts(WorkforceStore.getShifts(user.id));
    } else {
      setShifts(WorkforceStore.getShifts(user.id));
      setTeamShifts(WorkforceStore.getAllShifts());
    }
  };

  useEffect(() => {
    refreshShifts();

    // Set Monday of current week as default start
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today);
    monday.setDate(diff);
    setCurrentWeekStart(monday);
  }, []);

  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(currentWeekStart);
      day.setDate(currentWeekStart.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const formatDayName = (date: Date) => {
    return date.toLocaleDateString("it-IT", { weekday: "short" });
  };

  const formatDayNum = (date: Date) => {
    return date.getDate();
  };

  const formatIsoDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  // Nav actions
  const handlePrevWeek = () => {
    const newMonday = new Date(currentWeekStart);
    newMonday.setDate(currentWeekStart.getDate() - 7);
    setCurrentWeekStart(newMonday);
  };

  const handleNextWeek = () => {
    const newMonday = new Date(currentWeekStart);
    newMonday.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(newMonday);
  };

  // Add shift (Manager)
  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !shiftDate || !startTime || !endTime) return;

    const newShift: MockShift = {
      id: `shift-added-${Date.now()}`,
      user_id: selectedUser,
      date: shiftDate,
      start_time: startTime,
      end_time: endTime,
      role_required: shiftRole,
    };

    // Save shift
    const all = WorkforceStore.getAllShifts();
    all.push(newShift);
    localStorage.setItem("wf_shifts", JSON.stringify(all));

    refreshShifts();
    setIsAddShiftOpen(false);

    // Notify
    WorkforceStore.addNotification({
      user_id: selectedUser,
      title: "New Shift Assigned",
      message: `You have been allocated a ${shiftRole} shift on ${shiftDate} (${startTime} - ${endTime}).`,
      is_read: false,
    });
  };

  // Request Swap (Worker)
  const handleSwapOpen = (shift: MockShift) => {
    setSelectedShift(shift);
    setIsSwapOpen(true);
  };

  const handleSwapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedShift) return;

    WorkforceStore.addShiftSwap({
      requester_shift_id: selectedShift.id,
      target_shift_id: "shift-placeholder", // Simulates general pool swap
      requester_id: currentUser.id,
      requester_name: currentUser.full_name,
    });

    setIsSwapOpen(false);
    setSelectedShift(null);
    setSwapReason("");

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Shift Swap Requested",
      message: `Your swap request for your shift on ${selectedShift.date} has been sent for manager approval.`,
      is_read: false,
    });
  };

  if (!currentUser) return null;

  const weekDays = getWeekDays();
  const isManager = currentUser.role === "manager" || currentUser.role === "admin";

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Shift Scheduler
          </h2>
          <p className="text-xs text-muted-foreground">
            {isManager
              ? "Allocate plant rotas, coordinate shift swaps, and oversee workforce capacities."
              : "Review your weekly shifts, register swap requests, and check team rosters."}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Week Nav controls */}
          <div className="flex items-center rounded-lg bg-card border border-border-muted p-1 text-muted-foreground">
            <button onClick={handlePrevWeek} className="p-1.5 rounded hover:bg-secondary hover:text-foreground">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-extrabold px-3 uppercase tracking-wider text-foreground">
              Week of {currentWeekStart.toLocaleDateString("it-IT", { day: "numeric", month: "short" })}
            </span>
            <button onClick={handleNextWeek} className="p-1.5 rounded hover:bg-secondary hover:text-foreground">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {isManager && (
            <button
              onClick={() => setIsAddShiftOpen(true)}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
            >
              <Plus className="w-4 h-4" />
              <span>Allocate Shift</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Rota Grids */}
      {isManager ? (
        /* MANAGER CAPACITY VIEW: Displays all workers in a horizontal grid by day */
        <div className="premium-card overflow-hidden">
          <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted bg-secondary/15">
            Milano Plant - Team Rota Grid
          </span>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-secondary/40 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[9px]">
                  <th className="p-4 w-44">Crew Member</th>
                  {weekDays.map(day => (
                    <th key={day.toISOString()} className="p-4 min-w-32 border-l border-border-muted text-center">
                      <div className="capitalize">{formatDayName(day)}</div>
                      <div className="text-xs text-foreground font-black mt-0.5">{formatDayNum(day)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-muted">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-secondary/15 transition-all">
                    <td className="p-4 font-bold border-r border-border-muted">
                      <div className="text-xs text-foreground">{u.full_name}</div>
                      <div className="text-[9px] text-muted-foreground uppercase capitalize">{u.role}</div>
                    </td>
                    
                    {weekDays.map(day => {
                      const dayStr = formatIsoDate(day);
                      // Find shifts for this user on this day
                      const dayShifts = teamShifts.filter(s => s.user_id === u.id && s.date === dayStr);
                      return (
                        <td key={dayStr} className="p-2 border-l border-border-muted text-center align-middle">
                          {dayShifts.map(s => (
                            <div key={s.id} className="p-2 rounded bg-primary/10 border border-primary/20 text-left mb-1 last:mb-0">
                              <span className="text-[10px] font-bold text-primary block leading-none">{s.role_required}</span>
                              <span className="text-[9px] text-muted-foreground font-medium block mt-1.5 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-primary/70" />
                                {s.start_time} - {s.end_time}
                              </span>
                            </div>
                          ))}
                          {dayShifts.length === 0 && (
                            <span className="text-[10px] text-muted-foreground/40 font-semibold uppercase">Off Duty</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* WORKER PERSONAL VIEW: Displays week cards list */
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {weekDays.map(day => {
            const dayStr = formatIsoDate(day);
            const isToday = formatIsoDate(new Date()) === dayStr;
            const dayShifts = shifts.filter(s => s.date === dayStr);
            
            return (
              <div
                key={dayStr}
                className={`premium-card p-4 flex flex-col justify-between min-h-48 border transition-all ${
                  isToday ? "border-primary bg-primary/5" : "border-border-muted"
                }`}
              >
                <div>
                  <div className="flex justify-between items-baseline pb-2 border-b border-border-muted">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{formatDayName(day)}</span>
                    <span className={`text-sm font-black ${isToday ? "text-primary" : "text-foreground"}`}>{formatDayNum(day)}</span>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {dayShifts.map(s => (
                      <div key={s.id} className="space-y-1">
                        <span className="text-[10px] font-extrabold text-foreground block leading-tight">{s.role_required}</span>
                        <span className="text-[9px] text-muted-foreground font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-primary" />
                          {s.start_time} - {s.end_time}
                        </span>
                        
                        <button
                          onClick={() => handleSwapOpen(s)}
                          className="mt-3 w-full py-1.5 px-2 rounded bg-secondary hover:bg-primary hover:text-primary-foreground text-muted-foreground text-[8px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border border-border-muted transition-all"
                        >
                          <ArrowRightLeft className="w-2.5 h-2.5" />
                          <span>Swap Shift</span>
                        </button>
                      </div>
                    ))}
                    {dayShifts.length === 0 && (
                      <div className="py-4 text-center text-[10px] text-muted-foreground/50 font-bold uppercase tracking-wide">
                        Off Duty
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Allocate Shift Modal (Manager) */}
      {isAddShiftOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Allocate Crew Shift
              </h3>
              <button
                onClick={() => setIsAddShiftOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleAddShift} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Crew Member
                </label>
                <select
                  required
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                >
                  <option value="">Select crew...</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.role.toUpperCase()})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={shiftDate}
                    onChange={(e) => setShiftDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Role Category
                  </label>
                  <select
                    value={shiftRole}
                    onChange={(e) => setShiftRole(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  >
                    <option value="Logistics Operator">Logistics Operator</option>
                    <option value="Forklift Captain">Forklift Captain</option>
                    <option value="Assembler Crew A">Assembler Crew A</option>
                    <option value="Packer Lead">Packer Lead</option>
                    <option value="Shift Supervisor">Shift Supervisor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Save and Publish Shift
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Shift Swap Modal (Worker) */}
      {isSwapOpen && selectedShift && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Request Shift Swap
              </h3>
              <button
                onClick={() => { setIsSwapOpen(false); setSelectedShift(null); }}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <div className="p-3.5 rounded-lg bg-secondary/35 border border-border-muted mb-4 text-xs">
              <div className="font-bold text-foreground">Selected Shift Details:</div>
              <p className="text-muted-foreground mt-1">Date: {selectedShift.date}</p>
              <p className="text-muted-foreground">Hours: {selectedShift.start_time} - {selectedShift.end_time}</p>
              <p className="text-muted-foreground">Role: {selectedShift.role_required}</p>
            </div>

            <form onSubmit={handleSwapSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Reason for Shift Swap
                </label>
                <textarea
                  required
                  rows={3}
                  value={swapReason}
                  onChange={(e) => setSwapReason(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="e.g. Doctor appointment conflict or urgent family obligation..."
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Publish Swap Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

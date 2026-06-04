"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockAnnouncement, MockUser } from "@/lib/db/mockData";
import { Megaphone, Plus, Award, CheckCircle2, ShieldCheck, Clock, ShieldAlert, Sparkles, Inbox } from "lucide-react";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<MockAnnouncement[]>([]);
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [users, setUsers] = useState<MockUser[]>([]);

  // Form states (Manager)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPolicy, setIsPolicy] = useState(false);

  const refreshAnnouncements = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    setUsers(WorkforceStore.getUsers());
    
    const data = WorkforceStore.getAnnouncements();
    // Sort chronological: recent first
    data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setAnnouncements(data);
  };

  useEffect(() => {
    refreshAnnouncements();
  }, []);

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !title || !content) return;

    const newAnn: MockAnnouncement = {
      id: `ann-${Date.now()}`,
      company_id: currentUser.company_id,
      title,
      content,
      is_policy: isPolicy,
      created_at: new Date().toISOString(),
      read_by: [currentUser.id], // Author has read it
    };

    const all = WorkforceStore.getAnnouncements();
    all.push(newAnn);
    localStorage.setItem("wf_announcements", JSON.stringify(all));

    refreshAnnouncements();
    setIsFormOpen(false);
    setTitle("");
    setContent("");
    setIsPolicy(false);

    // Create notifications for all other users
    const otherUsers = WorkforceStore.getUsers().filter(u => u.id !== currentUser.id);
    otherUsers.forEach(u => {
      WorkforceStore.addNotification({
        user_id: u.id,
        title: isPolicy ? "URGENT: New Company Policy Published" : "New Company Announcement",
        message: `"${title}" has been published. Please review details.`,
        is_read: false,
      });
    });
  };

  const handleAcknowledge = (id: string) => {
    if (!currentUser) return;
    WorkforceStore.readAnnouncement(id, currentUser.id);
    refreshAnnouncements();

    // Create confirmation notification
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Policy Receipt Signed",
      message: "You have digitally signed the policy receipt. Thank you.",
      is_read: false,
    });
  };

  if (!currentUser) return null;

  const isManager = currentUser.role === "manager" || currentUser.role === "admin";

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Announcements & Safety Policies
          </h2>
          <p className="text-xs text-muted-foreground">
            {isManager
              ? "Publish safety directives, corporate guidelines, and audit worker read receipts."
              : "Review company posts, update compliance receipts, and sign digital safety acknowledgments."}
          </p>
        </div>

        {isManager && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {/* Main List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notice board list */}
        <div className="lg:col-span-2 space-y-4">
          {announcements.map((ann) => {
            const hasRead = ann.read_by.includes(currentUser.id);
            const readCount = ann.read_by.length;
            const totalRequired = users.length;
            
            return (
              <div
                key={ann.id}
                className={`premium-card p-5 relative overflow-hidden group border ${
                  ann.is_policy && !hasRead ? "border-primary/50 bg-primary/5" : "border-border-muted"
                }`}
              >
                {/* Policy strip badge */}
                {ann.is_policy && (
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary"></div>
                )}

                <div className="flex items-center justify-between pb-3 border-b border-border-muted">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-xs font-bold text-foreground">
                      {ann.title}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                    ann.is_policy ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                  }`}>
                    {ann.is_policy ? "Mandatory Policy" : "Standard Notice"}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground mt-4 leading-relaxed whitespace-pre-line">
                  {ann.content}
                </p>

                {/* Footer section (Digital Receipt or Audit Details) */}
                <div className="mt-5 border-t border-border-muted pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Posted {new Date(ann.created_at).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>

                  {ann.is_policy ? (
                    hasRead ? (
                      <div className="flex items-center gap-1 text-success text-[10px] font-bold uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>✓ Digitally Acknowledged</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAcknowledge(ann.id)}
                        className="px-4 py-2 rounded bg-primary hover:bg-primary/95 text-primary-foreground text-[10px] font-extrabold uppercase tracking-widest transition-all shadow-md shadow-primary/10"
                      >
                        Sign Digital Safety Receipt
                      </button>
                    )
                  ) : (
                    !hasRead && (
                      <button
                        onClick={() => handleAcknowledge(ann.id)}
                        className="text-[10px] text-primary hover:underline font-bold"
                      >
                        Mark as Read
                      </button>
                    )
                  )}
                </div>

                {/* Manager read receipt audit */}
                {isManager && (
                  <div className="mt-4 p-3 rounded-lg bg-secondary/35 border border-border-muted text-[10px] font-semibold text-muted-foreground">
                    <div className="flex justify-between items-center mb-1.5">
                      <span>READ RECEIPTS AUDIT:</span>
                      <span className="text-foreground font-bold">{readCount} / {totalRequired} crew acknowledged</span>
                    </div>
                    <div className="w-full h-1 bg-secondary rounded-full overflow-hidden mb-2">
                      <div className="h-full bg-primary" style={{ width: `${(readCount / totalRequired) * 100}%` }}></div>
                    </div>
                    {/* List of readers */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {users.map(u => {
                        const read = ann.read_by.includes(u.id);
                        return (
                          <span
                            key={u.id}
                            className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                              read ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                            }`}
                          >
                            {u.full_name} ({read ? "READ" : "UNREAD"})
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {announcements.length === 0 && (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <Inbox className="w-10 h-10" />
              <p className="text-xs font-bold uppercase">No announcements posted.</p>
            </div>
          )}
        </div>

        {/* Informative Side Panels */}
        <div className="space-y-6">
          <div className="premium-card p-5 flex flex-col gap-3">
            <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-3 border-b border-border-muted">
              Union Regulations & Receipts
            </span>
            <div className="space-y-2 text-[10px] font-semibold text-muted-foreground leading-normal">
              <p>
                In compliance with Italian labor legislation and CCNL industrial guidelines, digital signatures on safety announcements constitute formal policy notice records.
              </p>
              <p className="text-primary font-bold">
                Read receipts are directly integrated with corporate insurance compliance files.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Post Announcement Modal (Manager) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Post Notice to notice board
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Announcement Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  placeholder="e.g. Zone D Warehouse Expansion Safety Alert"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Notice Content Details
                </label>
                <textarea
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="Describe notice details, safety rules updates, guidelines or company news here..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="isPolicy"
                  type="checkbox"
                  checked={isPolicy}
                  onChange={(e) => setIsPolicy(e.target.checked)}
                  className="rounded bg-secondary border-border-muted text-primary focus:ring-0"
                />
                <label htmlFor="isPolicy" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest cursor-pointer">
                  Urgent: Request Digital Receipt (Mandatory)
                </label>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Publish Announcement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockNotification } from "@/lib/db/mockData";
import { Bell, CheckCircle2, Trash, Clock, Inbox } from "lucide-react";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<MockNotification[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const refreshNotifications = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    const data = WorkforceStore.getNotifications(user.id);
    setNotifications(data);
  };

  useEffect(() => {
    refreshNotifications();
  }, []);

  const handleMarkRead = (id: string) => {
    WorkforceStore.markNotificationRead(id);
    refreshNotifications();
  };

  const handleClearAll = () => {
    if (!currentUser) return;
    WorkforceStore.clearAllNotifications(currentUser.id);
    refreshNotifications();
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Notification Center
          </h2>
          <p className="text-xs text-muted-foreground">
            Review status updates regarding shift swaps, expenses, and policy releases.
          </p>
        </div>
        
        {notifications.some(n => !n.is_read) && (
          <button
            onClick={handleClearAll}
            className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all text-muted-foreground hover:text-foreground"
          >
            <Trash className="w-4 h-4" />
            <span>Clear Unread</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
              n.is_read
                ? "bg-card/50 border-border-muted/50 opacity-70"
                : "premium-card border-primary/20 bg-primary/5"
            }`}
          >
            <div className="flex gap-3">
              <div className={`p-2 rounded-lg shrink-0 ${
                n.is_read ? "bg-secondary text-muted-foreground" : "bg-primary/10 text-primary"
              }`}>
                <Bell className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className={`text-xs font-bold ${n.is_read ? "text-muted-foreground" : "text-foreground"}`}>
                  {n.title}
                </h4>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {n.message}
                </p>
                <span className="text-[9px] text-muted-foreground mt-2 flex items-center gap-1 font-semibold">
                  <Clock className="w-3 h-3 text-primary/70" />
                  {new Date(n.created_at).toLocaleDateString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>

            {!n.is_read && (
              <button
                onClick={() => handleMarkRead(n.id)}
                className="p-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all shrink-0 border border-border-muted"
                title="Mark as Read"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="premium-card p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
            <Inbox className="w-10 h-10" />
            <p className="text-xs font-bold uppercase">No notifications found.</p>
          </div>
        )}
      </div>
    </div>
  );
}

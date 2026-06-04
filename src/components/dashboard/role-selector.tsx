"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";
import { Wrench, Shield, Users, ArrowRightLeft } from "lucide-react";

export default function RoleSelector() {
  const [activeUser, setActiveUser] = useState<MockUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<MockUser[]>([]);

  useEffect(() => {
    // Load active user and all users
    setActiveUser(WorkforceStore.getActiveUser());
    setUsers(WorkforceStore.getUsers());

    // Listen for storage events to update state
    const handleStorage = () => {
      setActiveUser(WorkforceStore.getActiveUser());
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleRoleChange = (userId: string) => {
    WorkforceStore.setActiveUser(userId);
    setIsOpen(false);
    // Reload page to refresh routing and server states
    window.location.reload();
  };

  if (!activeUser) return null;

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="w-4 h-4 text-red-400" />;
      case "manager":
        return <Users className="w-4 h-4 text-blue-400" />;
      default:
        return <Wrench className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <div className="relative z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-secondary/80 border border-primary/20 hover:border-primary/50 text-foreground transition-all duration-200"
      >
        <span className="flex items-center gap-1 text-primary animate-pulse">
          <ArrowRightLeft className="w-3.5 h-3.5" />
          SIMULATOR:
        </span>
        <span className="flex items-center gap-1.5">
          {getRoleIcon(activeUser.role)}
          {activeUser.full_name} ({activeUser.role.toUpperCase()})
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-card border border-border shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-2 border-b border-border-muted bg-secondary/30">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Switch Test Account
            </span>
          </div>
          <div className="p-1.5 flex flex-col gap-1">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleRoleChange(u.id)}
                className={`flex flex-col text-left w-full px-3 py-2 rounded-lg transition-all duration-200 ${
                  activeUser.id === u.id
                    ? "bg-primary/10 border-l-2 border-primary text-foreground"
                    : "hover:bg-secondary/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2 font-medium text-xs">
                  {getRoleIcon(u.role)}
                  <span>{u.full_name}</span>
                </div>
                <div className="text-[10px] text-muted-foreground pl-6 mt-0.5">
                  Role: {u.role.toUpperCase()} | Rate: €{u.hourly_rate}/h
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

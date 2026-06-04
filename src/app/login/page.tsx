"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkforceStore } from "@/lib/db/store";
import { Building, ShieldCheck, Mail, Lock, Wrench, Users, Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      setIsLoading(false);
      return;
    }

    // Standard credential checking against our mock user emails
    const match = WorkforceStore.getUsers().find((u) => u.email === email);
    if (match) {
      WorkforceStore.setActiveUser(match.id);
      router.push("/dashboard");
    } else {
      setError("Invalid credentials. Try using one of the simulator accounts below.");
      setIsLoading(false);
    }
  };

  const handleSimulatorLogin = (userId: string) => {
    setIsLoading(true);
    WorkforceStore.setActiveUser(userId);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[100px] pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <Building className="w-8 h-8 text-primary" />
          <span className="font-extrabold text-xl tracking-wider text-foreground">
            WORKFORCE <span className="text-primary font-black">PRO</span>
          </span>
        </Link>
        <h2 className="text-center text-xl font-bold uppercase tracking-widest text-foreground">
          Sign in to your Workspace
        </h2>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Or{" "}
          <Link href="/signup" className="font-semibold text-primary hover:text-primary/80 transition-colors">
            create a new company workspace
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="premium-card py-8 px-6 shadow-2xl">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLoginSubmit}>
            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Work Email Address
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Password
                </label>
                <div className="text-[10px]">
                  <Link href="/reset-password" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                    Forgot password?
                  </Link>
                </div>
              </div>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/95 disabled:bg-primary/50 text-primary-foreground font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/10"
              >
                {isLoading ? "Signing in..." : "Sign In to Dashboard"}
              </button>
            </div>
          </form>

          {/* Quick Demo Simulator Section */}
          <div className="mt-8 border-t border-border-muted pt-6">
            <span className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest text-center mb-4">
              Simulator Access (One-click Login)
            </span>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleSimulatorLogin("worker-rossi-101")}
                className="flex items-center justify-between px-4 py-2.5 rounded-lg border border-border-muted hover:border-primary/25 bg-secondary/35 text-xs text-foreground hover:bg-secondary/60 transition-all text-left"
              >
                <div className="flex items-center gap-2 font-medium">
                  <Wrench className="w-3.5 h-3.5 text-primary" />
                  <div>
                    <p className="font-bold text-xs text-foreground">Giovanni Rossi</p>
                    <p className="text-[9px] text-muted-foreground">worker@workforce.pro</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase text-primary/70 bg-primary/5 px-2 py-0.5 rounded">
                  Worker
                </span>
              </button>

              <button
                onClick={() => handleSimulatorLogin("manager-bianchi-202")}
                className="flex items-center justify-between px-4 py-2.5 rounded-lg border border-border-muted hover:border-primary/25 bg-secondary/35 text-xs text-foreground hover:bg-secondary/60 transition-all text-left"
              >
                <div className="flex items-center gap-2 font-medium">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <div>
                    <p className="font-bold text-xs text-foreground">Marco Bianchi</p>
                    <p className="text-[9px] text-muted-foreground">manager@workforce.pro</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase text-blue-400 bg-blue-500/5 px-2 py-0.5 rounded">
                  Manager
                </span>
              </button>

              <button
                onClick={() => handleSimulatorLogin("admin-neri-303")}
                className="flex items-center justify-between px-4 py-2.5 rounded-lg border border-border-muted hover:border-primary/25 bg-secondary/35 text-xs text-foreground hover:bg-secondary/60 transition-all text-left"
              >
                <div className="flex items-center gap-2 font-medium">
                  <Shield className="w-3.5 h-3.5 text-red-400" />
                  <div>
                    <p className="font-bold text-xs text-foreground">Francesca Neri</p>
                    <p className="text-[9px] text-muted-foreground">admin@workforce.pro</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase text-red-400 bg-red-500/5 px-2 py-0.5 rounded">
                  Admin
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

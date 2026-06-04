"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkforceStore } from "@/lib/db/store";
import { Building, ShieldCheck, Mail, Lock, User, Briefcase } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [planParam, setPlanParam] = useState("worker_monthly_49");

  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(planParam);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const plan = urlParams.get("plan") || "worker_monthly_49";
    setPlanParam(plan);
    setSelectedPlan(plan);
  }, []);

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!fullName || !email || !password || !companyName) {
      setError("Please fill in all fields to register.");
      setIsLoading(false);
      return;
    }

    // Simulate database registration
    // We add the user to our local memory database
    const users = WorkforceStore.getUsers();
    
    // Check if email already registered
    if (users.find(u => u.email === email)) {
      setError("Email already in use. Try logging in.");
      setIsLoading(false);
      return;
    }

    const newUserId = `user-${Date.now()}`;
    const newUserRole = selectedPlan === "worker_monthly_49" ? "worker" : (selectedPlan === "team_monthly_199" ? "manager" : "admin");

    const newMockUser = {
      id: newUserId,
      email,
      full_name: fullName,
      role: newUserRole as 'worker' | 'manager' | 'admin',
      company_id: `company-${Date.now()}`,
      salary_gross: 3000.00,
      salary_net: 2100.00,
      hourly_rate: 18.00,
      holiday_accrued: 160.0,
      holiday_used: 0.0,
      sickness_used: 0,
    };

    // Add user and redirect
    const allUsers = [...users, newMockUser];
    localStorage.setItem("wf_users", JSON.stringify(allUsers));
    WorkforceStore.setActiveUser(newUserId);
    
    // Also save dummy company details
    localStorage.setItem("wf_company", JSON.stringify({
      id: newMockUser.company_id,
      name: companyName,
    }));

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
          Create workforce account
        </h2>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Or{" "}
          <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
            log in to existing account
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

          <form className="space-y-4" onSubmit={handleSignupSubmit}>
            <div>
              <label htmlFor="fullName" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Full Name
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="Giovanni Rossi"
                />
              </div>
            </div>

            <div>
              <label htmlFor="companyName" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Company Name
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                </div>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="Milano Industrial SpA"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Work Email Address
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Secure Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <div>
              <label htmlFor="plan" className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Choose Subscription Plan
              </label>
              <select
                id="plan"
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="mt-1 block w-full px-3 py-2.5 rounded-lg bg-secondary/60 border border-border-muted text-xs text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
              >
                <option value="worker_monthly_49">Individual Worker – €49/month</option>
                <option value="team_monthly_199">Team Leader – €199/month (up to 10 workers)</option>
                <option value="enterprise_monthly_999">Enterprise – €999/month (unlimited workers)</option>
              </select>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/95 disabled:bg-primary/50 text-primary-foreground font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/10"
              >
                {isLoading ? "Creating Account..." : "Create Account & Try Free"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

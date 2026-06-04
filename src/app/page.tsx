"use client";

import Link from "next/link";
import { Building, ShieldCheck, Zap, Users, ArrowRight, ShieldAlert, Award, FileSpreadsheet, Lock, HeartPulse } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Top Banner for Simulation Mode */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 text-center py-2 px-4 flex items-center justify-center gap-2 text-xs font-semibold text-amber-400">
        <ShieldAlert className="w-4 h-4 animate-bounce" />
        <span>WORKFORCE PRO Demo Environment is active. Instant sign-in is enabled!</span>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <Building className="w-6 h-6 text-primary" />
          <span className="font-extrabold text-base md:text-lg tracking-wider text-foreground">
            WORKFORCE <span className="text-primary font-black">PRO</span>
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <a href="#features" className="hover:text-primary transition-colors">Features</a>
          <a href="#sectors" className="hover:text-primary transition-colors">Sectors</a>
          <Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-xs font-semibold hover:text-primary transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold transition-all shadow-lg shadow-primary/20"
          >
            Free Trial
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center items-center text-center px-6 py-20 md:py-32 max-w-5xl mx-auto overflow-hidden">
        {/* Ambient background lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] md:w-[500px] md:h-[500px] rounded-full bg-primary/10 blur-[80px] md:blur-[120px] pointer-events-none"></div>

        <span className="px-3 py-1 rounded-full bg-secondary/80 border border-primary/20 text-primary text-[10px] font-extrabold uppercase tracking-widest mb-6">
          Premium Workforce Management Suite
        </span>

        <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight leading-none text-foreground uppercase max-w-4xl">
          Industrial Strength <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-400 to-amber-500">
            Workforce Management
          </span>
        </h1>

        <p className="mt-6 text-sm md:text-base text-muted-foreground max-w-2xl leading-relaxed">
          Manage shifts, digital pay slips (Busta Paga), tax files (CUD), expense audits, and sickness certificates (Malattia). The production-ready suite built for modern factory and field crews.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xl shadow-primary/25"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-border bg-card/50 hover:bg-secondary/50 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
          >
            View Pricing
          </Link>
        </div>

        {/* Highlight Stats Bar */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12 w-full border border-border bg-card/30 backdrop-blur p-8 rounded-2xl">
          <div>
            <div className="text-2xl md:text-3xl font-black text-primary">€1.2M+</div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Payroll Processed</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-primary">150,000+</div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Shifts Synced</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-primary">99.98%</div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Compliance Rate</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-primary">&lt; 3 Min</div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Average Response</div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-20 md:py-28 border-t border-border bg-secondary/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
              Engineered for Compliance
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold uppercase mt-2">
              Every Industrial Feature, Covered
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground mt-4">
              Designed explicitly to remove paperwork overhead from factory floor, logistics centers, construction sites, and cleaning dispatch hubs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="premium-card p-6">
              <FileSpreadsheet className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Busta Paga & CUD</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Allow workers to instantly upload and access their digital payroll slips. Automatically compare net, gross, and overtime pay with actual tracked work logs.
              </p>
            </div>

            <div className="premium-card p-6">
              <HeartPulse className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Malattia & Sickness</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Seamless certificate upload and calendar tracking. Auto-calculate paid sickness balance limits for Italian and European labor guidelines.
              </p>
            </div>

            <div className="premium-card p-6">
              <Zap className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Shift Scheduler</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Dynamic calendar to organize shift rotas. Workers can submit shift swap requests directly from their phones, pending automated manager approval loops.
              </p>
            </div>

            <div className="premium-card p-6">
              <Users className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Overtime Tracker</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Auto-calculate overtime hours beyond 8h/day or 40h/week. Built-in workflow for overtime requests and approvals mapped to labor contract rules.
              </p>
            </div>

            <div className="premium-card p-6">
              <Award className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Expense Auditing</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Upload receipts for meals, travel, or tools directly from mobile cameras. Managers approve expenses to sync directly with payroll calculations.
              </p>
            </div>

            <div className="premium-card p-6">
              <Lock className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-sm font-bold uppercase text-foreground">Enterprise Security</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Wired with Supabase Row Level Security (RLS). Strict isolated data access ensures workers only inspect their own schedules, while managers oversee teams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Sectors */}
      <section id="sectors" className="py-20 md:py-28 max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
              Sectors We Empower
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold uppercase mt-2">
              Built For The Real World
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground mt-4 leading-relaxed">
              We do not build software for remote tech startups. We build tools for physical businesses whose teams work on assembly lines, construction scaffolding, airport tarmac logistics, and commercial maintenance sectors.
            </p>
            
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Factories & Assembly Lines</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Warehouse & Logistics Operations</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Construction Crews & Field Maintenance</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Cleaning & Facility Services Companies</span>
              </div>
            </div>
          </div>

          <div className="relative border border-border p-6 rounded-2xl bg-card overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl"></div>
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-success"></div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Live Shift Report
                </span>
              </div>
              <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                Milano Plant
              </span>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex justify-between items-center">
                <div>
                  <div className="text-xs font-bold">Giovanni Rossi</div>
                  <div className="text-[9px] text-muted-foreground">Logistics Operator</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-primary">08:00 - 16:00</div>
                  <div className="text-[9px] text-success">Checked In</div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex justify-between items-center">
                <div>
                  <div className="text-xs font-bold">Antonio Bianchi</div>
                  <div className="text-[9px] text-muted-foreground">Forklift Driver</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-primary">08:00 - 16:00</div>
                  <div className="text-[9px] text-success">Checked In</div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex justify-between items-center opacity-65">
                <div>
                  <div className="text-xs font-bold">Matteo Neri</div>
                  <div className="text-[9px] text-muted-foreground">Assembler Crew A</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-muted-foreground">16:00 - 00:00</div>
                  <div className="text-[9px] text-amber-500">Scheduled</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10 mt-auto text-center text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-primary" />
            <span className="font-extrabold text-foreground tracking-wider">
              WORKFORCE <span className="text-primary font-black">PRO</span>
            </span>
          </div>
          <p>© 2026 WORKFORCE PRO SpA. All rights reserved. Premium Enterprise Suite.</p>
        </div>
      </footer>
    </div>
  );
}

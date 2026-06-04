import Link from "next/link";

export default function TimeSheetShieldLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="rounded-[32px] border border-border bg-card/80 p-6 shadow-[0_20px_80px_-45px_rgba(245,196,83,0.45)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-[0.35em] text-primary">
                TimeSheet Shield™
              </div>
              <h1 className="mt-5 text-3xl font-black tracking-tight text-foreground sm:text-4xl">Protect your working minutes, payroll, and rights with premium evidence-driven comparison.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">Upload your handwritten records, company timesheets and payroll slips, then use the comparison engine to find missing minutes, unpaid overtime and wrong deductions.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:w-[32rem]">
              {[
                { href: "/timesheet-shield", label: "Overview" },
                { href: "/timesheet-shield/upload", label: "Upload" },
                { href: "/timesheet-shield/compare", label: "Compare" },
                { href: "/timesheet-shield/disputes", label: "Disputes" },
                { href: "/timesheet-shield/reports", label: "Reports" },
              ].map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className="rounded-2xl border border-border bg-background/80 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary"
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}

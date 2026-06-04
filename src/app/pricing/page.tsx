"use client";

import Link from "next/link";
import { Building, Check, ArrowLeft, HelpCircle } from "lucide-react";

export default function PricingPage() {
  const tiers = [
    {
      name: "Individual Worker",
      price: "49",
      period: "month",
      description: "Ideal for single operators tracking their personal shifts, paid hours, and document records.",
      features: [
        "Track daily work & overtime hours",
        "Upload & archive Busta Paga & CUD",
        "Submit sickness (Malattia) certificates",
        "Request shift swaps in scheduler",
        "Submit travel & tool expense reports",
        "PWA mobile offline support",
      ],
      cta: "Start Individual Trial",
      planKey: "worker_monthly_49",
      popular: false,
    },
    {
      name: "Team Leader",
      price: "199",
      period: "month",
      description: "Best for supervisors, team leads, and small logistics/construction firms managing up to 10 workers.",
      features: [
        "Includes up to 10 workers",
        "Manager Dashboard & approvals flow",
        "Assign weekly shift rotas",
        "Approve/reject overtime & expenses",
        "Company announcement board",
        "CSV data exporting for accounting",
        "Priority email support",
      ],
      cta: "Start Team Trial",
      planKey: "team_monthly_199",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "999",
      period: "month",
      description: "Built for large industrial manufacturers, cleaning corporations, and heavy logistics facilities.",
      features: [
        "Unlimited workers & teams",
        "Full Admin configuration console",
        "Custom payroll PDF parsing API",
        "SLA guaranteed phone support",
        "Granular role-level security (RLS)",
        "Advanced custom analytics reports",
        "Dedicated account manager",
      ],
      cta: "Contact Enterprise Sales",
      planKey: "enterprise_monthly_999",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation Header */}
      <header className="border-b border-border h-16 flex items-center justify-between px-6 md:px-12 max-w-7xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2">
          <Building className="w-5 h-5 text-primary" />
          <span className="font-extrabold text-sm tracking-wider">
            WORKFORCE <span className="text-primary font-black">PRO</span>
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 md:py-20 w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="px-3 py-1 rounded-full bg-secondary/80 border border-primary/20 text-primary text-[10px] font-extrabold uppercase tracking-widest">
            Transparent Pricing
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-foreground mt-4">
            Industrial Strength ROI
          </h1>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Eliminate operational overhead, avoid compliance penalties, and empower your factory crews. Choose the package tailored to your organization size.
          </p>
        </div>

        {/* Pricing Grids */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-20">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`premium-card p-6 md:p-8 flex flex-col relative ${
                tier.popular ? "border-2 border-primary/60 shadow-xl shadow-primary/5" : ""
              }`}
            >
              {tier.popular && (
                <span className="absolute top-0 right-6 -translate-y-1/2 bg-primary text-primary-foreground text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
                  Most Popular
                </span>
              )}

              <div className="flex-1">
                <h3 className="text-base font-extrabold uppercase tracking-wide text-foreground">
                  {tier.name}
                </h3>
                <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed h-12">
                  {tier.description}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-3xl md:text-5xl font-black text-foreground">
                    €{tier.price}
                  </span>
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">
                    / {tier.period}
                  </span>
                </div>

                <div className="mt-8 border-t border-border-muted pt-6">
                  <ul className="space-y-3.5">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={`/signup?plan=${tier.planKey}`}
                  className={`w-full py-3 px-4 rounded-xl flex items-center justify-center text-xs font-extrabold uppercase tracking-wider transition-all duration-200 ${
                    tier.popular
                      ? "bg-primary text-primary-foreground hover:bg-primary/95 shadow-lg shadow-primary/10"
                      : "bg-secondary hover:bg-secondary/80 text-foreground border border-border-muted"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* FAQs */}
        <section className="max-w-4xl mx-auto border-t border-border pt-16">
          <h2 className="text-lg font-extrabold uppercase text-center mb-10 tracking-widest text-foreground">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>How does the 14-day free trial work?</span>
              </h3>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                You can register and try any plan (Worker or Team Leader) for 14 days without charge. You can cancel at any time directly in your billing panel.
              </p>
            </div>
            
            <div>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>Are billing integrations secure?</span>
              </h3>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                Yes, all subscription operations are powered directly by Stripe Checkout. WORKFORCE PRO never processes or stores your credit card details.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>Can we cancel or switch plans mid-month?</span>
              </h3>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                Absolutely. You can downgrade, upgrade, or cancel your subscription at any point. Stripe will automatically calculate and prorate your billing cycles.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>Is it compliant with local EU labor rules?</span>
              </h3>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                Yes. The layout fields are customized for European labor tracking standards, including Italian INPS sickness logging, and CUD annual tax certifications.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-6 text-center text-[10px] text-muted-foreground mt-auto">
        <p>© 2026 WORKFORCE PRO SpA. Secure payments encrypted via Stripe SSL.</p>
      </footer>
    </div>
  );
}

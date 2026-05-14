"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { BarChart3, CreditCard, FolderKanban, Gauge, Tags } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/expenses", label: "Expenses", icon: CreditCard },
  { href: "/budgets", label: "Budgets", icon: BarChart3 },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/settings", label: "Settings", icon: FolderKanban }
];

export function SynapseAppShell({ email, children }: { email: string | null | undefined; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen bg-[#030303] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="synapse-orb -left-24 top-24 h-[22rem] w-[22rem] bg-violet-600/40"
          style={{ animationDuration: "14s" }}
        />
        <div
          className="synapse-orb right-[-10%] top-1/3 h-[18rem] w-[18rem] bg-cyan-500/25"
          style={{ animationDuration: "11s", animationDelay: "1.5s" }}
        />
        <div
          className="synapse-orb bottom-10 left-1/3 h-[16rem] w-[16rem] bg-emerald-500/15"
          style={{ animationDuration: "16s", animationDelay: "2s" }}
        />
      </div>
      <div className="pointer-events-none fixed inset-0 void-grid opacity-[0.35]" aria-hidden />

      <header className="fixed left-1/2 top-6 z-50 w-[95%] max-w-4xl -translate-x-1/2">
        <div className="flex flex-col gap-3 rounded-full border border-white/10 bg-[#0a0a0a]/70 px-4 py-3 shadow-[0_0_40px_-18px_rgba(139,92,246,0.55)] backdrop-blur-[18px] transition-[box-shadow,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-violet-400 to-cyan-400 shadow-[0_0_12px_rgba(139,92,246,0.9)]" />
            <div className="min-w-0">
              <p className="font-serif text-lg tracking-[-0.03em] text-white">My Expenses</p>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">{email ?? "Signed in"}</p>
            </div>
          </div>

          <nav className="flex flex-1 flex-wrap items-center justify-center gap-x-4 gap-y-2" aria-label="Main navigation">
            {links.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    active
                      ? "text-white shadow-[0_0_18px_-8px_rgba(139,92,246,0.9)]"
                      : "text-neutral-400 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 opacity-80" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 justify-end sm:justify-start">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-black transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-[1.02] active:scale-[0.98]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 pt-28">{children}</div>

      <footer className="relative z-10 border-t border-white/5 bg-[#050505]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-serif text-3xl tracking-[-0.04em] text-white">My Expenses</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400">
              Synapse-grade finance cockpit: encrypted sessions, per-user data isolation, and export-ready ledgers.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-500">Product</p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-400">
              <li>Dashboard intelligence</li>
              <li>Budget guardrails</li>
              <li>CSV export</li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-500">Security</p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-400">
              <li>Hashed credentials</li>
              <li>JWT sessions</li>
              <li>Rate-limited resets</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-white/5 px-4 py-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} My Expenses</p>
          <p className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.18em] text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            All systems operational
          </p>
        </div>
      </footer>
    </div>
  );
}

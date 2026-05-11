import Link from "next/link";
import { BarChart3, CreditCard, FolderKanban, Gauge, Tags } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/expenses", label: "Expenses", icon: CreditCard },
  { href: "/budgets", label: "Budgets", icon: BarChart3 },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/settings", label: "Settings", icon: FolderKanban }
];

export function AppNav({ className }: { className?: string }) {
  return (
    <nav className={cn("flex gap-2 overflow-x-auto lg:grid", className)} aria-label="Main navigation">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="h-4 w-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

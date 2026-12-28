"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Printer, Waves } from "lucide-react";

import { SIMULATION_LABEL } from "@/lib/labels";

const MENU = [
  { href: "/", label: "Simulasi Harian" },
  { href: "/atur-skenario", label: "Atur Skenario" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 md:px-6">
        <p className="flex items-center gap-2 text-lg font-bold">
          <Waves className="text-brand" size={26} />
          RawaGuard AI
        </p>

        <nav aria-label="Menu utama" className="no-print flex gap-1">
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={`flex min-h-11 items-center border-b-4 px-4 font-semibold ${
                pathname === item.href
                  ? "border-brand text-brand"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button type="button" className="btn no-print ml-auto" onClick={() => window.print()}>
          <Printer size={17} /> Cetak
        </button>
      </div>

      <p className="border-t border-line bg-risk-moderate-soft px-4 py-1.5 text-center text-sm font-bold text-risk-moderate">
        {SIMULATION_LABEL}
      </p>
    </header>
  );
}


"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Activity,
  BrainCircuit,
  ChevronRight,
  LayoutDashboard,
  Map,
  MessageSquare,
  Settings2,
  ShieldCheck,
  Waves,
  Zap,
} from "lucide-react";

const menu = [
  {
    label: "Dashboard",
    sub: "Ringkasan operasional",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    label: "Digital Twin",
    sub: "Peta dan wilayah pilot",
    icon: Map,
    href: "/digital-twin",
  },
  {
    label: "AI Prediction",
    sub: "Analisis risiko banjir",
    icon: BrainCircuit,
    href: "/ai-prediction",
  },
  {
    label: "Simulation Center",
    sub: "Simulasi skenario",
    icon: Activity,
    href: "/simulation",
  },
  {
    label: "Infrastructure",
    sub: "Pompa dan sensor",
    icon: Zap,
    href: "/infrastructure",
  },
  {
    label: "Micro-Dispatch",
    sub: "Informasi kesiapsiagaan",
    icon: MessageSquare,
    href: "/micro-dispatch",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#24354a] bg-[#0d1726] lg:flex">
      {/* BRAND */}
      <div className="flex h-[76px] items-center gap-3 border-b border-[#24354a] px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
          <Waves size={25} />
        </div>

        <div>
          <h1 className="text-[17px] font-bold tracking-wide text-white">
            RAWAGUARD
          </h1>
          <p className="text-[9px] font-semibold tracking-[2.5px] text-cyan-400">
            FLOOD INTELLIGENCE
          </p>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="px-4 pt-7">
        <p className="section-label mb-3 px-2">
          Operations Menu
        </p>

        <nav className="space-y-1">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-md border px-3 py-3 transition-colors ${
                  active
                    ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-300"
                    : "border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/50 hover:text-slate-100"
                }`}
              >
                <Icon size={19} strokeWidth={1.8} />

                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">
                    {item.label}
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {item.sub}
                  </p>
                </div>

                {active && <ChevronRight size={15} />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* SYSTEM INFORMATION */}
      <div className="mt-auto p-4">
        <div className="rounded-lg border border-[#263b50] bg-[#111f30] p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              size={17}
              className="text-emerald-400"
            />
            <span className="text-xs font-semibold text-slate-200">
              System Integrity
            </span>
          </div>

          <p className="mt-2 text-[11px] text-slate-400">
            Prototype environment
          </p>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] text-slate-500">
              Application
            </span>
            <span className="text-[10px] text-cyan-400">
              DEMO BUILD
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 px-2 text-slate-500">
          <Settings2 size={15} />
          <span className="text-xs">
            System Configuration
          </span>
        </div>

        <p className="mt-4 px-2 text-[9px] tracking-wider text-slate-600">
          RAWAGUARD AI · VERSION 1.0
        </p>
      </div>
    </aside>
  );
}

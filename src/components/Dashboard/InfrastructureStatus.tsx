
"use client";

import {
  Activity,
  Radio,
  Waves,
  Zap,
  CloudRain,
  ShieldCheck,
  Database,
  Clock,
  CircleAlert,
} from "lucide-react";

const systems = [
  {
    name: "Rumah Pompa",
    english: "Pump Station 01",
    detail: "Kontrol operasional berbasis simulasi",
    status: "SIMULATED",
    icon: Zap,
    color: "text-emerald-400",
    dot: "bg-emerald-400",
    background: "bg-emerald-400/10",
  },
  {
    name: "Sensor Muka Air",
    english: "Water Level Sensor",
    detail: "Belum menerima data perangkat",
    status: "NOT CONNECTED",
    icon: Waves,
    color: "text-slate-400",
    dot: "bg-slate-500",
    background: "bg-slate-700/40",
  },
  {
    name: "Sensor Curah Hujan",
    english: "Rainfall Sensor",
    detail: "Belum menerima data perangkat",
    status: "NOT CONNECTED",
    icon: CloudRain,
    color: "text-slate-400",
    dot: "bg-slate-500",
    background: "bg-slate-700/40",
  },
];

export default function InfrastructureStatus() {
  return (
    <section
      className="panel min-w-0 p-4 md:p-5"
      id="infrastructure"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-100">
            Infrastructure Status
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Monitoring perangkat dan infrastruktur sistem
          </p>
        </div>

        <Activity size={18} className="text-cyan-400" />
      </div>

      {/* SUMMARY */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-emerald-500/20 bg-emerald-500/[0.04] p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              size={14}
              className="text-emerald-400"
            />
            <span className="text-[9px] font-bold tracking-wide text-emerald-400">
              SIMULATION READY
            </span>
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            01
          </p>
          <p className="text-[9px] text-slate-500">
            Simulated infrastructure
          </p>
        </div>

        <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
          <div className="flex items-center gap-2">
            <Radio size={14} className="text-slate-400" />
            <span className="text-[9px] font-bold tracking-wide text-slate-400">
              HARDWARE CONNECTION
            </span>
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            0/2
          </p>
          <p className="text-[9px] text-slate-500">
            Sensors connected
          </p>
        </div>
      </div>

      {/* DEVICE LIST */}
      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[10px] font-bold tracking-wider text-slate-400">
            MONITORED SYSTEMS
          </p>

          <span className="rounded border border-slate-700 px-2 py-1 text-[9px] text-slate-500">
            03 COMPONENTS
          </span>
        </div>

        <div className="divide-y divide-slate-800">
          {systems.map((system) => {
            const Icon = system.icon;

            return (
              <div
                key={system.name}
                className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`rounded-md ${system.background} p-2 ${system.color}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-200">
                      {system.name}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {system.english}
                    </p>

                    <p className="mt-1 text-[9px] text-slate-600">
                      {system.detail}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span
                    className={`inline-flex items-center justify-end gap-1.5 text-[9px] font-bold ${system.color}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${system.dot}`}
                    />
                    {system.status}
                  </span>

                  <p className="mt-1 text-[9px] text-slate-600">
                    DEMO ENVIRONMENT
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DATA ACQUISITION */}
      <div className="mt-5 rounded-md border border-slate-700 bg-[#0c1726] p-3">
        <div className="flex items-start gap-2">
          <Database
            size={16}
            className="mt-0.5 shrink-0 text-cyan-400"
          />

          <div>
            <p className="text-[11px] font-semibold text-slate-300">
              Data Acquisition
            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
              Sistem saat ini menggunakan data demonstrasi
              lokal. Integrasi sensor muka air dan curah hujan
              belum diaktifkan.
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
          <div className="flex items-center gap-1.5">
            <Clock size={11} className="text-slate-500" />
            <span className="text-[9px] text-slate-500">
              Integration status
            </span>
          </div>

          <span className="text-[9px] font-bold text-amber-400">
            PENDING INTEGRATION
          </span>
        </div>
      </div>

      {/* SYSTEM NOTICE */}
      <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-500/20 bg-amber-500/[0.04] p-3">
        <CircleAlert
          size={14}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <p className="text-[9px] leading-relaxed text-slate-400">
          Status perangkat merupakan representasi lingkungan
          demonstrasi dan belum menunjukkan koneksi hardware
          secara aktual.
        </p>
      </div>
    </section>
  );
}

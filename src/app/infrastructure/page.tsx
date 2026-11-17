
"use client";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useSimulation } from "@/context/SimulationContext";
import {
  Activity,
  Zap,
  Waves,
  CloudRain,
  Database,
  Radio,
  ShieldCheck,
  CircleAlert,
  CheckCircle2,
  Power,
  Server,
  Droplets,
} from "lucide-react";

function getRisk(level: number) {
  if (level >= 200) {
    return {
      label: "VERY HIGH",
      color: "text-red-400",
      background: "bg-red-500/10",
      border: "border-red-500/30",
    };
  }

  if (level >= 150) {
    return {
      label: "HIGH",
      color: "text-orange-400",
      background: "bg-orange-500/10",
      border: "border-orange-500/30",
    };
  }

  if (level >= 100) {
    return {
      label: "MODERATE",
      color: "text-amber-400",
      background: "bg-amber-500/10",
      border: "border-amber-500/30",
    };
  }

  return {
    label: "LOW",
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  };
}

export default function InfrastructurePage() {
  const {
    rainfall,
    waterLevel,
    pumpOn,
    hour,
    setPumpOn,
  } = useSimulation();

  const risk = getRisk(waterLevel);

  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">

            {/* PAGE HEADER */}
            <section>
              <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                INFRASTRUCTURE OPERATIONS
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white md:text-3xl">
                    Infrastructure Monitoring
                  </h1>

                  <p className="mt-2 text-sm text-slate-400">
                    Monitoring rumah pompa, sensor, dan infrastruktur
                    pendukung kesiapsiagaan banjir.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                  <span className="text-xs font-bold text-amber-400">
                    DEMO ENVIRONMENT
                  </span>
                </div>
              </div>
            </section>

            {/* NOTICE */}
            <section className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

              <div>
                <h3 className="text-sm font-semibold text-amber-300">
                  Infrastructure Data Notice
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Halaman ini menggunakan parameter simulasi lokal.
                  Status pompa mengikuti Simulation Center, sedangkan
                  sensor dan perangkat fisik belum terhubung.
                  Informasi ini bukan monitoring hardware secara aktual.
                </p>
              </div>
            </section>

            {/* OVERVIEW CARDS */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Pump Station
                  </span>
                  <Zap className="h-5 w-5 text-emerald-400" />
                </div>

                <p className={`mt-4 text-3xl font-bold ${
                  pumpOn ? "text-emerald-400" : "text-red-400"
                }`}>
                  {pumpOn ? "ON" : "OFF"}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Demo Pump Station 01
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Water Level
                  </span>
                  <Waves className="h-5 w-5 text-blue-400" />
                </div>

                <p className="mt-4 text-3xl font-bold text-blue-400">
                  {waterLevel}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    cm
                  </span>
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Nilai hasil simulasi
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Rainfall
                  </span>
                  <CloudRain className="h-5 w-5 text-cyan-400" />
                </div>

                <p className="mt-4 text-3xl font-bold text-cyan-400">
                  {rainfall}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    mm
                  </span>
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Parameter curah hujan simulasi
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Risk Indicator
                  </span>
                  <Activity className="h-5 w-5 text-amber-400" />
                </div>

                <p className={`mt-4 text-2xl font-bold ${risk.color}`}>
                  {risk.label}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Kategori berdasarkan formula demo
                </p>
              </div>
            </section>

            {/* INFRASTRUCTURE ASSET */}
            <section>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">
                  Infrastructure Assets
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Daftar komponen infrastruktur dalam lingkungan prototype.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                {/* PUMP STATION */}
                <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-emerald-500/10 p-3">
                        <Zap className="h-6 w-6 text-emerald-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-white">
                          Rumah Pompa
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Demo Pump Station 01
                        </p>
                      </div>
                    </div>

                    <span className={`rounded-md px-3 py-1 text-xs font-bold ${
                      pumpOn
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}>
                      {pumpOn ? "RUNNING · DEMO" : "STOPPED · DEMO"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-700 bg-[#0b1524] p-4">
                      <p className="text-xs text-slate-500">
                        Operational Status
                      </p>

                      <p className={`mt-2 text-xl font-bold ${
                        pumpOn ? "text-emerald-400" : "text-red-400"
                      }`}>
                        {pumpOn ? "ON" : "OFF"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-700 bg-[#0b1524] p-4">
                      <p className="text-xs text-slate-500">
                        Pump Discharge
                      </p>

                      <p className="mt-2 text-lg font-bold text-slate-400">
                        N/A
                      </p>

                      <p className="mt-1 text-[10px] text-slate-600">
                        Belum tersedia
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <p className="text-xs font-semibold text-slate-300">
                      Demo Pump Control
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Kontrol ini hanya mengubah status simulasi,
                      bukan mengoperasikan pompa fisik.
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setPumpOn(true)}
                        disabled={pumpOn}
                        className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Power size={15} />
                        TURN ON
                      </button>

                      <button
                        onClick={() => setPumpOn(false)}
                        disabled={!pumpOn}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Power size={15} />
                        TURN OFF
                      </button>
                    </div>
                  </div>
                </div>

                {/* WATER LEVEL SENSOR */}
                <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-500/10 p-3">
                        <Waves className="h-6 w-6 text-blue-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-white">
                          Sensor Muka Air
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Water Level Sensor
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md bg-slate-700/50 px-3 py-1 text-xs font-bold text-slate-400">
                      NOT CONNECTED
                    </span>
                  </div>

                  <div className="mt-6 rounded-lg border border-slate-700 bg-[#0b1524] p-4">
                    <p className="text-xs text-slate-500">
                      Simulated Water Level
                    </p>

                    <div className="mt-2 flex items-end gap-2">
                      <span className="text-3xl font-bold text-blue-400">
                        {waterLevel}
                      </span>

                      <span className="mb-1 text-sm text-slate-500">
                        cm
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full rounded-full bg-blue-400 transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (waterLevel / 250) * 100)}%`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-[10px] text-slate-500">
                      Visualisasi nilai dari SimulationContext.
                      Bukan pembacaan sensor aktual.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <Radio size={14} />
                    Hardware connection belum tersedia.
                  </div>
                </div>

                {/* RAINFALL SENSOR */}
                <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-cyan-500/10 p-3">
                        <CloudRain className="h-6 w-6 text-cyan-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-white">
                          Sensor Curah Hujan
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Rainfall Sensor
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md bg-slate-700/50 px-3 py-1 text-xs font-bold text-slate-400">
                      NOT CONNECTED
                    </span>
                  </div>

                  <div className="mt-6 rounded-lg border border-slate-700 bg-[#0b1524] p-4">
                    <p className="text-xs text-slate-500">
                      Simulated Rainfall
                    </p>

                    <div className="mt-2 flex items-end gap-2">
                      <span className="text-3xl font-bold text-cyan-400">
                        {rainfall}
                      </span>

                      <span className="mb-1 text-sm text-slate-500">
                        mm
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (rainfall / 150) * 100)}%`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-[10px] text-slate-500">
                      Visualisasi parameter dari Simulation Center.
                      Bukan pembacaan sensor aktual.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <Radio size={14} />
                    Hardware connection belum tersedia.
                  </div>
                </div>

                {/* RETENTION CAPACITY */}
                <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-violet-500/10 p-3">
                        <Database className="h-6 w-6 text-violet-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-white">
                          Kapasitas Penampungan
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Retention / Storage Capacity
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md bg-slate-700/50 px-3 py-1 text-xs font-bold text-slate-400">
                      DATA PENDING
                    </span>
                  </div>

                  <div className="mt-6 rounded-lg border border-slate-700 bg-[#0b1524] p-4">
                    <div className="flex items-center gap-3">
                      <Droplets className="h-8 w-8 text-violet-400" />

                      <div>
                        <p className="text-xs text-slate-500">
                          Available Capacity
                        </p>

                        <p className="mt-1 text-xl font-bold text-slate-400">
                          Belum tersedia
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      Data kapasitas membutuhkan spesifikasi teknis
                      kolam atau penampungan yang akan dimonitor.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SYSTEM HEALTH */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
              <div className="flex items-center gap-2">
                <Server className="h-5 w-5 text-cyan-400" />

                <div>
                  <h2 className="font-bold text-white">
                    System Connectivity
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Status integrasi komponen prototype.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">

                <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />

                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Local Simulation Engine
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Shared simulation parameters
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-emerald-400">
                    ACTIVE
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <Radio className="h-5 w-5 text-amber-400" />

                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Physical Sensor Integration
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Water level and rainfall hardware
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-amber-400">
                    PENDING
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-amber-400" />

                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Infrastructure Verification
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Field validation and technical specifications
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-amber-400">
                    PENDING
                  </span>
                </div>
              </div>
            </section>

            {/* OPERATIONAL SUMMARY */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-400" />

                <h2 className="font-bold text-white">
                  Current Simulation Snapshot
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-500">Scenario Time</p>
                  <p className="mt-2 font-semibold text-white">
                    {String(hour).padStart(2, "0")}:00 WIB
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Rainfall</p>
                  <p className="mt-2 font-semibold text-cyan-400">
                    {rainfall} mm
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Water Level</p>
                  <p className="mt-2 font-semibold text-blue-400">
                    {waterLevel} cm
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Pump Status</p>
                  <p className={`mt-2 font-semibold ${
                    pumpOn ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {pumpOn ? "ON" : "OFF"}
                  </p>
                </div>
              </div>
            </section>

            {/* FOOTER */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 py-4">
              <p className="text-xs text-slate-600">
                RawaGuard AI · Infrastructure Monitoring
              </p>

              <p className="text-xs text-amber-500">
                DEMONSTRATION DATA — NOT LIVE HARDWARE
              </p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

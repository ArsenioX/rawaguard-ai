
"use client";

import {
  Activity,
  ArrowUpRight,
  BrainCircuit,
  Clock,
  CloudRain,
  Droplets,
  ExternalLink,
  MapPin,
  MessageSquare,
  Radio,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Waves,
} from "lucide-react";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

import MetricCard from "@/components/Dashboard/MetricCard";
import RainfallChart from "@/components/Dashboard/RainfallChart";
import InfrastructureStatus from "@/components/Dashboard/InfrastructureStatus";
import DigitalTwin from "@/components/Dashboard/DigitalTwin";

import { useSimulation } from "@/context/SimulationContext";

import {
  subscribeDispatchHistory,
  type DispatchHistoryItem,
} from "@/lib/dispatch-storage";

// ======================================================
// DISPATCH STORAGE SNAPSHOT
// ======================================================

const STORAGE_KEY = "rawaguard-dispatch-history";

function getDispatchSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

// ======================================================
// HELPER
// ======================================================

function formatDispatchDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Waktu tidak tersedia";
  }

  return parsedDate.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRiskStyle(risk: string) {
  const normalized = risk.toUpperCase();

  if (normalized.includes("VERY HIGH")) {
    return {
      label: "VERY HIGH",
      color: "text-red-400",
      background: "bg-red-500/10",
      border: "border-red-500/20",
    };
  }

  if (normalized.includes("HIGH")) {
    return {
      label: "HIGH",
      color: "text-orange-400",
      background: "bg-orange-500/10",
      border: "border-orange-500/20",
    };
  }

  if (normalized.includes("MODERATE")) {
    return {
      label: "MODERATE",
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    };
  }

  return {
    label: "LOW",
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  };
}

function getStatusStyle(status: string) {
  switch (status) {
    case "APPROVED":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

    case "DISTRIBUTED":
      return "border-cyan-500/20 bg-cyan-500/10 text-cyan-400";

    case "REVIEWED":
      return "border-blue-500/20 bg-blue-500/10 text-blue-400";

    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  }
}

// ======================================================
// QUICK ACCESS DATA
// ======================================================

const quickAccess = [
  {
    title: "Digital Twin",
    description: "Peta geospasial dan simulasi genangan",
    href: "/digital-twin",
    icon: Waves,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
  },
  {
    title: "AI Prediction",
    description: "Analisis risiko menggunakan Gemini",
    href: "/ai-prediction",
    icon: BrainCircuit,
    color: "text-violet-400",
    background: "bg-violet-500/10",
  },
  {
    title: "Simulation Center",
    description: "Pengaturan dan perbandingan skenario",
    href: "/simulation",
    icon: Activity,
    color: "text-sky-400",
    background: "bg-sky-500/10",
  },
  {
    title: "Infrastructure",
    description: "Monitoring pompa dan sensor",
    href: "/infrastructure",
    icon: Zap,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
  },
  {
    title: "Micro-Dispatch",
    description: "Informasi kesiapsiagaan dan validasi",
    href: "/micro-dispatch",
    icon: MessageSquare,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },
];

// ======================================================
// MAIN PAGE
// ======================================================

export default function Home() {
  return <DashboardContent />;
}

// ======================================================
// DASHBOARD CONTENT
// ======================================================

function DashboardContent() {
  const {
    rainfall,
    waterLevel,
    pumpOn,
    risk,
    riskColor,
    hour,
    lastUpdated,
  } = useSimulation();

  // Sinkronisasi riwayat Micro-Dispatch
  const dispatchSnapshot = useSyncExternalStore(
    subscribeDispatchHistory,
    getDispatchSnapshot,
    getServerSnapshot
  );

  const dispatchHistory = useMemo<DispatchHistoryItem[]>(() => {
    try {
      const parsed = JSON.parse(dispatchSnapshot);

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [dispatchSnapshot]);

  const latestDispatches = dispatchHistory.slice(0, 3);

  const approvedCount = dispatchHistory.filter(
    (item) =>
      item.status === "APPROVED" ||
      item.status === "DISTRIBUTED"
  ).length;

  const pendingCount = dispatchHistory.filter(
    (item) => item.status === "GENERATED"
  ).length;

  const riskStyle = getRiskStyle(risk);

  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">

            {/* ==========================================
                PAGE HEADER
            ========================================== */}

            <section
              id="overview"
              className="flex flex-wrap items-end justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Activity
                    size={15}
                    className="text-cyan-400"
                  />

                  <p className="section-label text-cyan-400">
                    FLOOD MONITORING & EARLY WARNING SYSTEM
                  </p>
                </div>

                <h1 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">
                  Operations Command Center
                </h1>

                <p className="mt-2 text-xs text-slate-400">
                  Pusat kendali dan pemantauan kesiapsiagaan banjir
                  wilayah pilot Rawa Buaya, Jakarta Barat.
                </p>
              </div>

              <div className="rounded-md border border-slate-700 bg-[#0c1726] px-4 py-3">
                <p className="text-[9px] font-bold tracking-wider text-slate-500">
                  PILOT IMPLEMENTATION AREA
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-200">
                  RW 04 · RT 12 & RT 16
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Kelurahan Rawa Buaya
                </p>
              </div>
            </section>

            {/* ==========================================
                SYSTEM NOTICE
            ========================================== */}

            <section className="flex items-start gap-3 rounded-md border border-amber-500/20 bg-amber-500/[0.04] px-4 py-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <div>
                <p className="text-xs font-semibold text-amber-300">
                  DEMONSTRATION ENVIRONMENT
                </p>

                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                  Dashboard menggunakan data simulasi lokal.
                  Nilai yang ditampilkan bukan hasil pengukuran
                  sensor aktual maupun peringatan resmi banjir.
                  Keputusan lapangan tetap mengacu pada informasi
                  BPBD dan petugas berwenang.
                </p>
              </div>
            </section>

            {/* ==========================================
                SYSTEM UPDATE
            ========================================== */}

            <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-700 bg-[#0c1726] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-amber-500/10 p-2">
                  <Radio
                    size={17}
                    className="text-amber-400"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-amber-300">
                    LOCAL SIMULATION ENGINE
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Sumber data: Simulation Context
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[9px] font-semibold text-slate-500">
                  LAST SCENARIO UPDATE
                </p>

                <p className="mt-1 text-xs font-mono text-slate-300">
                  {lastUpdated}
                </p>
              </div>
            </section>

            {/* ==========================================
                HYDROLOGICAL METRICS
            ========================================== */}

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="section-label">
                    HYDROLOGICAL INDICATORS
                  </h2>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Ringkasan parameter kondisi lingkungan simulasi
                  </p>
                </div>

                <span className="rounded border border-slate-700 px-2 py-1 text-[9px] text-slate-400">
                  DEMO METRICS
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Curah Hujan"
                  subtitle="Rainfall intensity"
                  value={rainfall}
                  unit="mm"
                  icon={CloudRain}
                  accent="bg-cyan-500/10 text-cyan-400"
                  note="Simulasi · Intensitas curah hujan"
                />

                <MetricCard
                  title="Tinggi Muka Air"
                  subtitle="Water level"
                  value={waterLevel}
                  unit="cm"
                  icon={Droplets}
                  accent="bg-sky-500/10 text-sky-400"
                  note="Simulasi · Formula ilustratif"
                />

                <MetricCard
                  title="Rumah Pompa"
                  subtitle="Pump infrastructure"
                  value={pumpOn ? "ON" : "OFF"}
                  unit="status"
                  icon={Zap}
                  accent="bg-emerald-500/10 text-emerald-400"
                  note="Demo Pump Station 01"
                />

                <MetricCard
                  title="Risk Indicator"
                  subtitle="Simulation classification"
                  value={risk}
                  unit="demo"
                  icon={AlertTriangle}
                  accent={`${riskColor} bg-amber-500/10`}
                  note="Kategori berdasarkan formula simulasi"
                />
              </div>
            </section>

            {/* ==========================================
                DIGITAL TWIN
            ========================================== */}

            <section id="digital-twin">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="section-label">
                    GEOSPATIAL OPERATIONS
                  </h2>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Pemetaan wilayah, infrastruktur, dan simulasi
                    genangan.
                  </p>
                </div>

                <Link
                  href="/digital-twin"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Buka Digital Twin
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <DigitalTwin />
            </section>

            {/* ==========================================
                AI PREDICTION + DISPATCH SUMMARY
            ========================================== */}

            <section
              className="grid min-w-0 gap-4 xl:grid-cols-2"
              id="operations-overview"
            >

              {/* AI PREDICTION */}

              <section className="panel min-w-0 p-4 md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-md bg-violet-500/10 p-2">
                      <BrainCircuit
                        size={18}
                        className="text-violet-400"
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        AI Prediction
                      </h3>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Gemini-assisted scenario analysis
                      </p>
                    </div>
                  </div>

                  <span className="rounded border border-violet-500/20 bg-violet-500/10 px-2 py-1 text-[9px] font-bold text-violet-400">
                    API INTEGRATED
                  </span>
                </div>

                <div className="mt-5 rounded-md border border-slate-700 bg-[#0c1726] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="section-label">
                      CURRENT SIMULATION RISK
                    </p>

                    <span
                      className={`rounded border px-2 py-1 text-[9px] font-bold ${riskStyle.color} ${riskStyle.background} ${riskStyle.border}`}
                    >
                      {riskStyle.label}
                    </span>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {waterLevel}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      cm
                    </span>
                  </p>

                  <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                    Parameter simulasi yang dapat digunakan
                    sebagai masukan untuk analisis AI. Kategori
                    ini berasal dari formula lokal, bukan
                    prediksi hidrologis terverifikasi.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
                    <p className="text-[9px] text-slate-500">
                      AI Provider
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-200">
                      Google Gemini
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
                    <p className="text-[9px] text-slate-500">
                      Analysis Mode
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-200">
                      On Demand
                    </p>
                  </div>
                </div>

                <Link
                  href="/ai-prediction"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/20"
                >
                  Open AI Prediction
                  <ArrowUpRight size={14} />
                </Link>
              </section>

              {/* MICRO DISPATCH */}

              <section className="panel min-w-0 p-4 md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-md bg-amber-500/10 p-2">
                      <MessageSquare
                        size={18}
                        className="text-amber-400"
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        Micro-Dispatch Overview
                      </h3>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Ringkasan informasi kesiapsiagaan
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/micro-dispatch"
                    className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    Buka Modul
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
                    <p className="text-[9px] text-slate-500">
                      Total Draft
                    </p>

                    <p className="mt-2 text-xl font-bold text-white">
                      {dispatchHistory.length}
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
                    <p className="text-[9px] text-slate-500">
                      Menunggu Review
                    </p>

                    <p className="mt-2 text-xl font-bold text-amber-400">
                      {pendingCount}
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-700 bg-[#0c1726] p-3">
                    <p className="text-[9px] text-slate-500">
                      Approved / Sent
                    </p>

                    <p className="mt-2 text-xl font-bold text-emerald-400">
                      {approvedCount}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="section-label">
                      RECENT DISPATCH HISTORY
                    </p>

                    <span className="text-[9px] text-slate-500">
                      Latest 3 records
                    </span>
                  </div>

                  {latestDispatches.length > 0 ? (
                    <div className="space-y-2">
                      {latestDispatches.map((item) => {
                        const itemRisk = getRiskStyle(item.risk);

                        return (
                          <div
                            key={item.id}
                            className="rounded-md border border-slate-700 bg-[#0c1726] p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <MapPin
                                  size={12}
                                  className="text-cyan-400"
                                />

                                <span className="text-[10px] font-semibold text-slate-200">
                                  {item.targetRT}
                                </span>
                              </div>

                              <span
                                className={`rounded border px-2 py-1 text-[8px] font-bold ${getStatusStyle(item.status)}`}
                              >
                                {item.status}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded px-2 py-1 text-[8px] font-bold ${itemRisk.color} ${itemRisk.background}`}
                              >
                                {itemRisk.label}
                              </span>

                              <span className="text-[9px] text-slate-500">
                                {item.dispatchType === "public"
                                  ? "Public Dispatch"
                                  : "Internal Dispatch"}
                              </span>
                            </div>

                            <div className="mt-2 flex items-center gap-1.5 text-[9px] text-slate-500">
                              <Clock size={11} />
                              {formatDispatchDate(item.createdAt)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-md border border-dashed border-slate-700 bg-[#0c1726]/50 px-4 py-8 text-center">
                      <MessageSquare
                        size={23}
                        className="mx-auto text-slate-600"
                      />

                      <p className="mt-3 text-xs font-semibold text-slate-400">
                        Belum ada riwayat Micro-Dispatch
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Draft yang disimpan akan tampil di bagian ini.
                      </p>
                    </div>
                  )}
                </div>

                <Link
                  href="/micro-dispatch"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                >
                  Manage Micro-Dispatch
                  <ArrowUpRight size={14} />
                </Link>
              </section>
            </section>

            {/* ==========================================
                INFRASTRUCTURE MONITORING
            ========================================== */}

            <section id="infrastructure">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="section-label">
                    INFRASTRUCTURE MONITORING
                  </h2>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Ringkasan status rumah pompa, sensor,
                    dan infrastruktur pendukung.
                  </p>
                </div>

                <Link
                  href="/infrastructure"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Buka Infrastructure
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <InfrastructureStatus />
            </section>

            {/* ==========================================
                ANALYTICS
            ========================================== */}

            <section
              id="analytics"
              className="grid min-w-0 gap-4 xl:grid-cols-[1.65fr_1fr]"
            >
              <RainfallChart />

              <section className="panel min-w-0 p-4 md:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Environmental Snapshot
                    </h3>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Ringkasan skenario yang sedang aktif
                    </p>
                  </div>

                  <Activity
                    size={17}
                    className="text-cyan-400"
                  />
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Rainfall
                      </span>

                      <span className="font-semibold text-cyan-400">
                        {rainfall} mm
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{
                          width: `${Math.min(100, (rainfall / 150) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Water Level
                      </span>

                      <span className="font-semibold text-sky-400">
                        {waterLevel} cm
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-sky-400"
                        style={{
                          width: `${Math.min(100, (waterLevel / 250) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                    <span className="text-slate-400">
                      Pump Station
                    </span>

                    <span
                      className={
                        pumpOn
                          ? "font-semibold text-emerald-400"
                          : "font-semibold text-red-400"
                      }
                    >
                      {pumpOn ? "ON" : "OFF"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                    <span className="text-slate-400">
                      Scenario Time
                    </span>

                    <span className="font-semibold text-violet-400">
                      {String(hour).padStart(2, "0")}:00 WIB
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                    <span className="text-slate-400">
                      Risk Classification
                    </span>

                    <span className={`font-bold ${riskColor}`}>
                      {risk}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-md border border-amber-500/20 bg-amber-500/[0.04] p-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      size={13}
                      className="mt-0.5 shrink-0 text-amber-400"
                    />

                    <p className="text-[9px] leading-relaxed text-slate-400">
                      Nilai merupakan hasil formula simulasi
                      lokal dan tidak menggambarkan kondisi
                      banjir aktual.
                    </p>
                  </div>
                </div>
              </section>
            </section>

            {/* ==========================================
                QUICK ACCESS
            ========================================== */}

            <section>
              <div className="mb-3">
                <h2 className="section-label">
                  SYSTEM MODULES
                </h2>

                <p className="mt-1 text-[10px] text-slate-500">
                  Akses cepat seluruh modul RawaGuard AI.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {quickAccess.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="group rounded-md border border-slate-700 bg-[#0c1726] p-4 transition hover:border-cyan-500/40 hover:bg-[#122238]"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`rounded-md p-2 ${item.background}`}>
                          <Icon
                            size={18}
                            className={item.color}
                          />
                        </div>

                        <ExternalLink
                          size={13}
                          className="text-slate-600 transition group-hover:text-cyan-400"
                        />
                      </div>

                      <h3 className="mt-4 text-xs font-semibold text-slate-200">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-[9px] leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* ==========================================
                FOOTER
            ========================================== */}

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 py-4">
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-slate-500">
                  RAWAGUARD AI
                </p>

                <p className="mt-1 text-[9px] text-slate-600">
                  FLOOD INTELLIGENCE & OPERATIONS CENTER
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-slate-500">
                  Prototype v1.0
                </p>

                <p className="mt-1 text-[9px] text-slate-600">
                  Demonstration Environment
                </p>
              </div>
            </footer>

          </div>
        </div>
      </div>
    </main>
  );
}

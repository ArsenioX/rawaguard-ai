
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import {
  Send,
  Clock3,
  CheckCircle2,
  ShieldCheck,
  Activity,
  RefreshCw,
  Filter,
  FileText,
  Radio,
} from "lucide-react";

type DispatchStatus =
  | "GENERATED"
  | "REVIEWED"
  | "APPROVED"
  | "DISTRIBUTED";

type DispatchHistoryItem = {
  id: number;
  targetRT: string;
  dispatchType: "internal" | "public";
  message: string;
  risk: string;
  createdAt: string;
  status: DispatchStatus;
};

const statusStyles: Record<DispatchStatus, string> = {
  GENERATED:
    "border-slate-500/30 bg-slate-500/10 text-slate-300",
  REVIEWED:
    "border-amber-500/30 bg-amber-500/10 text-amber-400",
  APPROVED:
    "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
  DISTRIBUTED:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
};

export default function DispatchPage() {
  const [history, setHistory] = useState<DispatchHistoryItem[]>([]);
  const [filterRT, setFilterRT] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selected, setSelected] =
    useState<DispatchHistoryItem | null>(null);
  const [loaded, setLoaded] = useState(false);

 function loadHistory() {
  try {
    const saved = localStorage.getItem(
      "rawaguard-dispatch-history"
    );

    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed)
      ? parsed as DispatchHistoryItem[]
      : [];
  } catch {
    console.error("Gagal membaca dispatch history.");
    return [];
  }
}

useEffect(() => {
  const timer = window.setTimeout(() => {
    setHistory(loadHistory());
    setLoaded(true);
  }, 0);

  return () => window.clearTimeout(timer);
}, []);
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchRT =
        filterRT === "ALL" || item.targetRT === filterRT;

      const matchType =
        filterType === "ALL" ||
        item.dispatchType === filterType;

      const matchStatus =
        filterStatus === "ALL" ||
        item.status === filterStatus;

      return matchRT && matchType && matchStatus;
    });
  }, [history, filterRT, filterType, filterStatus]);

  const stats = {
    total: history.length,
    generated: history.filter(
      (item) => item.status === "GENERATED"
    ).length,
    reviewed: history.filter(
      (item) => item.status === "REVIEWED"
    ).length,
    approved: history.filter(
      (item) => item.status === "APPROVED"
    ).length,
    distributed: history.filter(
      (item) => item.status === "DISTRIBUTED"
    ).length,
  };

  const statCards = [
    {
      label: "Total Dispatch",
      value: stats.total,
      icon: Send,
      color: "text-cyan-400",
    },
    {
      label: "Menunggu Review",
      value: stats.generated,
      icon: Clock3,
      color: "text-slate-300",
    },
    {
      label: "Sudah Disetujui",
      value: stats.approved,
      icon: ShieldCheck,
      color: "text-cyan-400",
    },
    {
      label: "Didistribusikan",
      value: stats.distributed,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">

            {/* PAGE HEADER */}
            <section>
              <div className="flex items-center gap-2 text-cyan-400">
                <Radio size={17} />
                <p className="text-xs font-semibold tracking-wider">
                  OPERATIONAL COMMUNICATION CENTER
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                Dispatch Monitoring
              </h1>

              <p className="mt-2 text-xs text-slate-400">
                Monitoring persetujuan dan distribusi informasi
                kesiapsiagaan wilayah pilot RawaGuard AI.
              </p>
            </section>

            {/* NOTICE */}
            <section className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-4">
              <Activity
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Browser Local Storage
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  Data ditampilkan dari riwayat browser lokal.
                  Belum tersinkronisasi dengan server atau perangkat
                  operator lainnya.
                </p>
              </div>
            </section>

            {/* STATISTICS */}
            <section>
              <h2 className="section-label mb-3">
                DISPATCH OVERVIEW
              </h2>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="panel p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] text-slate-500">
                          {item.label}
                        </p>
                        <Icon size={19} className={item.color} />
                      </div>

                      <p className="mt-4 text-3xl font-bold text-white">
                        {item.value}
                      </p>

                      <p className="mt-1 text-[9px] text-slate-500">
                        Catatan tersimpan
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* STATUS SUMMARY */}
            <section className="panel p-5">
              <h2 className="text-sm font-semibold text-white">
                Workflow Distribution
              </h2>

              <p className="mt-1 text-[10px] text-slate-500">
                Distribusi status seluruh catatan dispatch.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  ["Generated", stats.generated],
                  ["Reviewed", stats.reviewed],
                  ["Approved", stats.approved],
                  ["Distributed", stats.distributed],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] text-slate-500">
                      {label}
                    </p>
                    <p className="mt-1 text-xl font-bold text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* FILTERS */}
            <section className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-cyan-400" />
                  <h2 className="text-sm font-semibold text-white">
                    Dispatch Activity
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={loadHistory}
                  className="flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-[10px] text-slate-300 hover:bg-slate-800"
                >
                  <RefreshCw size={13} />
                  Refresh Data
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <select
                  value={filterRT}
                  onChange={(e) => setFilterRT(e.target.value)}
                  className="rounded-md border border-slate-700 bg-[#0c1726] px-3 py-3 text-xs text-slate-300 outline-none"
                >
                  <option value="ALL">Semua Wilayah</option>
                  <option value="RT 12">RT 12</option>
                  <option value="RT 16">RT 16</option>
                </select>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="rounded-md border border-slate-700 bg-[#0c1726] px-3 py-3 text-xs text-slate-300 outline-none"
                >
                  <option value="ALL">Semua Channel</option>
                  <option value="internal">Internal Dispatch</option>
                  <option value="public">Public Dispatch</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="rounded-md border border-slate-700 bg-[#0c1726] px-3 py-3 text-xs text-slate-300 outline-none"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="GENERATED">Generated</option>
                  <option value="REVIEWED">Reviewed</option>
                  <option value="APPROVED">Approved</option>
                  <option value="DISTRIBUTED">Distributed</option>
                </select>
              </div>

              {/* HISTORY TABLE */}
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="border-b border-slate-700 text-[10px] text-slate-500">
                      <th className="px-3 py-3">WILAYAH</th>
                      <th className="px-3 py-3">CHANNEL</th>
                      <th className="px-3 py-3">RISIKO</th>
                      <th className="px-3 py-3">WAKTU</th>
                      <th className="px-3 py-3">STATUS</th>
                      <th className="px-3 py-3">DETAIL</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredHistory.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-800 text-xs hover:bg-slate-800/30"
                      >
                        <td className="px-3 py-4 font-semibold text-white">
                          {item.targetRT}
                        </td>

                        <td className="px-3 py-4 text-slate-400">
                          {item.dispatchType.toUpperCase()}
                        </td>

                        <td className="px-3 py-4 text-slate-400">
                          {item.risk}
                        </td>

                        <td className="px-3 py-4 text-slate-500">
                          {new Date(item.createdAt).toLocaleString("id-ID")}
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`rounded border px-2 py-1 text-[9px] font-bold ${
                              statusStyles[item.status]
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="px-3 py-4">
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="text-cyan-400 hover:text-cyan-300"
                          >
                            Lihat
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredHistory.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-3 py-12 text-center text-xs text-slate-500"
                        >
                          {loaded
                            ? "Tidak ada data dispatch yang sesuai filter."
                            : "Memuat data dispatch..."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* DETAIL MODAL */}
            {selected && (
              <section className="panel border-cyan-500/20 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileText size={17} className="text-cyan-400" />
                    <h2 className="text-sm font-semibold text-white">
                      Dispatch Detail
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Tutup
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] text-slate-500">Wilayah</p>
                    <p className="mt-1 text-xs text-white">
                      {selected.targetRT} · RW 04
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500">Channel</p>
                    <p className="mt-1 text-xs text-white">
                      {selected.dispatchType.toUpperCase()}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500">Status</p>
                    <p className="mt-1 text-xs text-white">
                      {selected.status}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-md border border-slate-700 bg-[#0c1726] p-4">
                  <p className="mb-3 text-[10px] font-bold text-slate-500">
                    MESSAGE CONTENT
                  </p>
                  <p className="whitespace-pre-wrap text-xs leading-7 text-slate-300">
                    {selected.message}
                  </p>
                </div>
              </section>
            )}

            {/* FOOTER */}
            <p className="text-center text-[9px] text-slate-600">
              RAWAGUARD AI · DISPATCH MONITORING · PROTOTYPE MODE
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

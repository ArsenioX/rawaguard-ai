
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import {
  MessageCircle,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  Send,
  RefreshCw,
  Search,
  FileText,
  AlertCircle,
} from "lucide-react";

type DispatchStatus =
  | "GENERATED"
  | "REVIEWED"
  | "APPROVED"
  | "DISTRIBUTED";

type AnalysisSource = "gemini" | "local";

type DispatchSource = {
  title: string;
  uri: string;
};

type DispatchHistoryItem = {
  id: number;
  targetRT: string;
  dispatchType: "internal" | "public";
  message: string;
  risk: string;
  createdAt: string;
  status: DispatchStatus;

  // Informasi sumber analisis
  analysisSource?: AnalysisSource;
  fallbackReason?: string;

  // Referensi Google Search
  sources?: DispatchSource[];
  searchQueries?: string[];
};

const STORAGE_KEY = "rawaguard-dispatch-history";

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

const workflow: DispatchStatus[] = [
  "GENERATED",
  "REVIEWED",
  "APPROVED",
  "DISTRIBUTED",
];

export default function MicroDispatchPage() {
  const [history, setHistory] = useState<DispatchHistoryItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filterRT, setFilterRT] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);

  function readHistory(): DispatchHistoryItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      console.error("Gagal membaca riwayat dispatch.");
      return [];
    }
  }

  function refreshHistory() {
    const data = readHistory();
    setHistory(data);
  }

  // Load data dari localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(readHistory());
      setLoaded(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Simpan perubahan status ke localStorage
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      console.error("Gagal menyimpan riwayat dispatch.");
    }
  }, [history, loaded]);

  const selectedDispatch = history.find(
    (item) => item.id === selectedId
  );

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

      const matchSearch =
        item.message.toLowerCase().includes(search.toLowerCase()) ||
        item.targetRT.toLowerCase().includes(search.toLowerCase());

      return matchRT && matchType && matchStatus && matchSearch;
    });
  }, [history, filterRT, filterType, filterStatus, search]);

  const stats = {
    total: history.length,
    generated: history.filter((item) => item.status === "GENERATED").length,
    reviewed: history.filter((item) => item.status === "REVIEWED").length,
    approved: history.filter((item) => item.status === "APPROVED").length,
    distributed: history.filter((item) => item.status === "DISTRIBUTED").length,
  };

  function updateStatus(nextStatus: DispatchStatus) {
    if (!selectedDispatch) return;

    const currentIndex = workflow.indexOf(selectedDispatch.status);
    const nextIndex = workflow.indexOf(nextStatus);

    // Status hanya boleh bergerak satu tahap ke depan
    if (nextIndex !== currentIndex + 1) return;

    setHistory((prev) =>
      prev.map((item) =>
        item.id === selectedDispatch.id
          ? { ...item, status: nextStatus }
          : item
      )
    );
  }



  const whatsappUrl = selectedDispatch
    ? `https://wa.me/?text=${encodeURIComponent(selectedDispatch.message)}`
    : "";

  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">

            {/* HEADER */}
            <section>
              <div className="flex items-center gap-2 text-emerald-400">
                <MessageCircle size={17} />
                <p className="text-xs font-semibold tracking-wider">
                  OPERATIONAL COMMUNICATION CENTER
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                Micro-Dispatch Management
              </h1>

              <p className="mt-2 text-xs text-slate-400">
                Pengelolaan pesan kesiapsiagaan berdasarkan wilayah RT,
                mulai dari pemeriksaan hingga distribusi.
              </p>
            </section>

            {/* NOTICE */}
            <section className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-4">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Operator Verification Required
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  Semua pesan harus diperiksa dan diverifikasi oleh operator.
                  Informasi prototype bukan peringatan banjir resmi.
                </p>
              </div>
            </section>

            {/* STATISTICS */}
            <section>
              <h2 className="section-label mb-3">
                MICRO-DISPATCH OVERVIEW
              </h2>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Total Draft",
                    value: stats.total,
                    icon: FileText,
                    color: "text-cyan-400",
                  },
                  {
                    label: "Generated",
                    value: stats.generated,
                    icon: Clock3,
                    color: "text-slate-300",
                  },
                  {
                    label: "Reviewed",
                    value: stats.reviewed,
                    icon: ShieldCheck,
                    color: "text-amber-400",
                  },
                  {
                    label: "Approved",
                    value: stats.approved,
                    icon: CheckCircle2,
                    color: "text-emerald-400",
                  },
                ].map((item) => {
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
                    </div>
                  );
                })}
              </div>
            </section>

            {/* DISPATCH WORKSPACE */}
            <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">

              {/* DRAFT LIST */}
              <div className="panel min-w-0 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Dispatch Queue
                    </h2>
                    <p className="mt-1 text-[10px] text-slate-500">
                      Daftar draft dari AI Prediction
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={refreshHistory}
                    className="flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-[10px] text-slate-300 hover:bg-slate-800"
                  >
                    <RefreshCw size={13} />
                    Refresh
                  </button>
                </div>

                {/* SEARCH */}
                <div className="mt-4 flex items-center gap-2 rounded-md border border-slate-700 bg-[#0c1726] px-3">
                  <Search size={14} className="text-slate-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari RT atau isi pesan..."
                    className="w-full bg-transparent py-3 text-xs text-white outline-none placeholder:text-slate-600"
                  />
                </div>

                {/* FILTER */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <select
                    value={filterRT}
                    onChange={(e) => setFilterRT(e.target.value)}
                    className="rounded-md border border-slate-700 bg-[#0c1726] px-2 py-3 text-[10px] text-slate-300 outline-none"
                  >
                    <option value="ALL">Semua RT</option>
                    <option value="RT 12">RT 12</option>
                    <option value="RT 16">RT 16</option>
                  </select>

                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="rounded-md border border-slate-700 bg-[#0c1726] px-2 py-3 text-[10px] text-slate-300 outline-none"
                  >
                    <option value="ALL">Semua Channel</option>
                    <option value="internal">Internal</option>
                    <option value="public">Public</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="col-span-2 rounded-md border border-slate-700 bg-[#0c1726] px-2 py-3 text-[10px] text-slate-300 outline-none"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="GENERATED">Generated</option>
                    <option value="REVIEWED">Reviewed</option>
                    <option value="APPROVED">Approved</option>
                    <option value="DISTRIBUTED">Distributed</option>
                  </select>
                </div>

                {/* QUEUE ITEMS */}
                <div className="mt-4 max-h-[620px] space-y-2 overflow-y-auto pr-1">
                  {!loaded ? (
                    <p className="py-10 text-center text-xs text-slate-500">
                      Memuat data dispatch...
                    </p>
                  ) : filteredHistory.length === 0 ? (
                    <div className="rounded-md border border-dashed border-slate-700 p-8 text-center">
                      <MessageCircle
                        size={25}
                        className="mx-auto text-slate-600"
                      />
                      <p className="mt-3 text-xs font-semibold text-slate-300">
                        Belum ada draft dispatch
                      </p>
                      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                        Buat analisis dan simpan draft melalui halaman AI
                        Prediction terlebih dahulu.
                      </p>
                    </div>
                  ) : (
                    filteredHistory.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`w-full rounded-md border p-4 text-left transition ${
                          selectedId === item.id
                            ? "border-cyan-500/40 bg-cyan-500/[0.07]"
                            : "border-slate-700 bg-[#0c1726] hover:border-slate-500"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-white">
                            {item.targetRT} · RW 04
                          </p>

                          <span
                            className={`rounded border px-2 py-1 text-[9px] font-bold ${statusStyles[item.status]}`}
                          >
                            {item.status}
                          </span>
                        </div>

                      <div className="mt-3 flex items-center justify-between">
  <span className="text-[10px] text-slate-400">
    {item.dispatchType.toUpperCase()} DISPATCH
  </span>

  <span className="text-[10px] text-slate-500">
    {item.risk}
  </span>
</div>

<div className="mt-3 flex flex-wrap items-center gap-2">
  {item.analysisSource === "gemini" ? (
    <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold text-emerald-400">
      GEMINI AI
    </span>
  ) : item.analysisSource === "local" ? (
    <span className="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[9px] font-bold text-amber-400">
      LOCAL FALLBACK
    </span>
  ) : (
    <span className="rounded border border-slate-600/30 bg-slate-500/10 px-2 py-1 text-[9px] font-bold text-slate-400">
      SOURCE NOT RECORDED
    </span>
  )}
</div>

                        <p className="mt-2 text-[10px] text-slate-600">
                          {new Date(item.createdAt).toLocaleString("id-ID")}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* DETAIL AND APPROVAL */}
              <div className="panel min-w-0 p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-cyan-400" />
                  <h2 className="text-sm font-semibold text-white">
                    Dispatch Review Workspace
                  </h2>
                </div>

                {!selectedDispatch ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                    <FileText size={34} className="text-slate-600" />
                    <p className="mt-4 text-sm font-semibold text-slate-300">
                      Pilih Draft Dispatch
                    </p>
                    <p className="mt-2 max-w-xs text-[10px] leading-relaxed text-slate-500">
                      Pilih salah satu draft dari Dispatch Queue untuk
                      melihat isi pesan dan mengelola persetujuannya.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-md bg-[#0c1726] p-3">
                        <p className="text-[9px] text-slate-500">
                          TARGET WILAYAH
                        </p>
                        <p className="mt-2 text-sm font-bold text-white">
                          {selectedDispatch.targetRT} · RW 04
                        </p>
                      </div>

                      <div className="rounded-md bg-[#0c1726] p-3">
                        <p className="text-[9px] text-slate-500">
                          CHANNEL
                        </p>
                        <p className="mt-2 text-sm font-bold text-white">
                          {selectedDispatch.dispatchType.toUpperCase()}
                        </p>
                      </div>

                      <div className="rounded-md bg-[#0c1726] p-3">
                        <p className="text-[9px] text-slate-500">
                          RISK CATEGORY
                        </p>
                        <p className="mt-2 text-sm font-bold text-white">
                          {selectedDispatch.risk}
                        </p>
                      </div>

                      <div className="rounded-md bg-[#0c1726] p-3">
                        <p className="text-[9px] text-slate-500">
                          CURRENT STATUS
                        </p>
                        <div className="col-span-2 rounded-md bg-[#0c1726] p-3">
  <p className="text-[9px] text-slate-500">
    ANALYSIS SOURCE
  </p>

  <div className="mt-2">
    {selectedDispatch.analysisSource === "gemini" ? (
      <span className="inline-flex rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400">
        GEMINI AI ANALYSIS
      </span>
    ) : selectedDispatch.analysisSource === "local" ? (
      <span className="inline-flex rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-400">
        LOCAL RULE-BASED ANALYSIS
      </span>
    ) : (
      <span className="inline-flex rounded border border-slate-600/30 bg-slate-500/10 px-2 py-1 text-[10px] font-bold text-slate-400">
        SOURCE NOT RECORDED
      </span>
    )}
  </div>

  {selectedDispatch.fallbackReason && (
    <p className="mt-2 text-[10px] leading-relaxed text-amber-400">
      Alasan fallback: {selectedDispatch.fallbackReason}
    </p>
  )}

  {selectedDispatch.analysisSource === "local" && (
    <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
      Pesan ini dihasilkan melalui aturan simulasi lokal,
      bukan oleh Gemini AI dan bukan merupakan prediksi
      banjir aktual.
    </p>
  )}
</div>
                        <p className="mt-2 text-xs font-bold text-cyan-300">
                          {selectedDispatch.status}
                        </p>
                      </div>
                    </div>

                    {/* WORKFLOW */}
                    <div className="mt-5">
                      <p className="text-[10px] font-bold tracking-wider text-slate-400">
                        APPROVAL PROGRESS
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {workflow.map((status) => {
                          const completed =
                            workflow.indexOf(selectedDispatch.status) >=
                            workflow.indexOf(status);

                          return (
                            <div
                              key={status}
                              className={`rounded-md border p-2 text-center ${
                                completed
                                  ? "border-emerald-500/30 bg-emerald-500/10"
                                  : "border-slate-700 bg-[#0c1726]"
                              }`}
                            >
                              <p
                                className={`text-[9px] font-bold ${
                                  completed
                                    ? "text-emerald-400"
                                    : "text-slate-600"
                                }`}
                              >
                                {status}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* MESSAGE */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold tracking-wider text-slate-400">
                          MESSAGE CONTENT
                        </p>

                        <span className="text-[9px] text-slate-500">
                          {selectedDispatch.dispatchType.toUpperCase()}
                        </span>
                      </div>

                      <div className="mt-3 max-h-[350px] overflow-y-auto rounded-md border border-slate-700 bg-[#0c1726] p-4">
                        <p className="whitespace-pre-wrap text-xs leading-7 text-slate-300">
                          {selectedDispatch.message}
                        </p>
                      </div>
                    </div>

                    {selectedDispatch.sources &&
  selectedDispatch.sources.length > 0 && (
    <div className="mt-4 rounded-md border border-slate-700 bg-[#0c1726] p-4">
      <div className="flex items-center gap-2">
        <Search size={14} className="text-cyan-400" />

        <p className="text-[10px] font-bold tracking-wider text-slate-300">
          REFERENCE SOURCES
        </p>
      </div>

      <div className="mt-3 space-y-2">
        {selectedDispatch.sources.map((source, index) => (
          <a
            key={`${source.uri}-${index}`}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded border border-slate-700 p-3 text-[10px] text-cyan-300 hover:border-cyan-500/40"
          >
            {source.title}
          </a>
        ))}
      </div>
    </div>
  )}

                    {/* ACTIONS */}
                    <div className="mt-5 space-y-3">
                      {selectedDispatch.status === "GENERATED" && (
                        <button
                          type="button"
                          onClick={() => updateStatus("REVIEWED")}
                          className="flex w-full items-center justify-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                        >
                          <ShieldCheck size={15} />
                          Tandai Sudah Ditinjau
                        </button>
                      )}

                      {selectedDispatch.status === "REVIEWED" && (
                        <button
                          type="button"
                          onClick={() => updateStatus("APPROVED")}
                          className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 size={15} />
                          Setujui Dispatch
                        </button>
                      )}

                      {selectedDispatch.status === "APPROVED" && (
                        <>
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                          >
                            <Send size={15} />
                            Buka WhatsApp
                          </a>

                          <button
                            type="button"
                            onClick={() => updateStatus("DISTRIBUTED")}
                            className="flex w-full items-center justify-center gap-2 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                          >
                            <CheckCircle2 size={15} />
                            Konfirmasi Sudah Dikirim
                          </button>
                        </>
                      )}

                      {selectedDispatch.status === "DISTRIBUTED" && (
                        <div className="rounded-md border border-emerald-500/20 bg-emerald-500/[0.05] p-4 text-center">
                          <CheckCircle2
                            size={22}
                            className="mx-auto text-emerald-400"
                          />
                          <p className="mt-2 text-xs font-semibold text-emerald-300">
                            Dispatch Telah Dikonfirmasi
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
                      Status Distributed merupakan konfirmasi manual
                      operator setelah pesan benar-benar dikirim.
                      Membuka WhatsApp saja tidak mengubah status.
                    </p>
                  </>
                )}
              </div>
            </section>

            <footer className="pb-2 text-center text-[9px] text-slate-600">
              RAWAGUARD AI · MICRO-DISPATCH MANAGEMENT · PROTOTYPE MODE
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}

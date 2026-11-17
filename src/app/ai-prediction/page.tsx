
"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useSimulation } from "@/context/SimulationContext";
import {
  saveDispatchHistory,
  readDispatchHistory,
} from "@/lib/dispatch-storage";
import {
  BrainCircuit,
  CloudRain,
  Droplets,
  Zap,
  Clock3,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Activity,
  Send,
  Search,
  ExternalLink,
  FileText,
  RotateCcw,
} from "lucide-react";

type AnalysisResult = {
  summary: string;
  risk: string;
  riskExplanation: string;
  factors: string[];
  insight: string;
  recommendations: string[];
  dispatchMessage: string;
};
type AnalysisSource = "gemini" | "local";

type DispatchSource = {
  title: string;
  uri: string;
};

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
  sources?: DispatchSource[];
  searchQueries?: string[];
  analysisSource?: AnalysisSource;
fallbackReason?: string;
};

const riskStyles: Record<string, string> = {
  LOW: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  MODERATE: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  HIGH: "border-orange-500/30 bg-orange-500/10 text-orange-400",
  "VERY HIGH": "border-red-500/30 bg-red-500/10 text-red-400",
};

export default function AIPredictionPage() {
  const { rainfall, waterLevel, pumpOn, hour } = useSimulation();

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [targetRT, setTargetRT] = useState("RT 12");

  const [dispatchType, setDispatchType] = useState<
    "internal" | "public"
  >("internal");

  const [editedMessage, setEditedMessage] = useState("");
  const [draftSaved, setDraftSaved] = useState(false);

  const [dispatchSources, setDispatchSources] = useState<
    DispatchSource[]
  >([]);

  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [searchGrounded, setSearchGrounded] = useState(false);
  const [analysisSource, setAnalysisSource] =
  useState<AnalysisSource | null>(null);

const [fallbackReason, setFallbackReason] = useState("");

  // =========================================
  // GENERATE AI ANALYSIS
  // =========================================

  async function analyzeScenario() {
    setLoading(true);
    setError("");
    setAnalysis(null);
    setEditedMessage("");
    setDispatchSources([]);
    setSearchQueries([]);
    setSearchGrounded(false);
    setDraftSaved(false);
    setAnalysisSource(null);
setFallbackReason("");

    try {
      const response = await fetch("/api/ai-prediction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rainfall,
          waterLevel,
          pumpOn,
          hour,
        }),
        signal: AbortSignal.timeout(90000),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error(
          "Server tidak mengembalikan JSON. Periksa endpoint API dan terminal."
        );
      }

      const result = await response.json();
      

      if (!response.ok) {
        throw new Error(result.error || "Analisis gagal.");
      }

      if (!result.analysis) {
        throw new Error("Hasil analisis Gemini tidak ditemukan.");
      }

      const aiResult = result.analysis;

      // Identifikasi sumber analisis dari API.
setAnalysisSource(
  result.fallback === true ? "local" : "gemini"
);

setFallbackReason(
  typeof result.fallbackReason === "string"
    ? result.fallbackReason
    : ""
);

      if (
        typeof aiResult.summary !== "string" ||
        typeof aiResult.risk !== "string" ||
        typeof aiResult.riskExplanation !== "string" ||
        typeof aiResult.insight !== "string" ||
        typeof aiResult.dispatchMessage !== "string" ||
        !Array.isArray(aiResult.factors) ||
        !Array.isArray(aiResult.recommendations)
      ) {
        throw new Error("Struktur hasil analisis Gemini tidak valid.");
      }

      const normalizedAnalysis: AnalysisResult = {
        summary: aiResult.summary,
        risk: aiResult.risk,
        riskExplanation: aiResult.riskExplanation,
        insight: aiResult.insight,
        dispatchMessage: aiResult.dispatchMessage,
        factors: aiResult.factors.filter(
          (item: unknown): item is string =>
            typeof item === "string"
        ),
        recommendations: aiResult.recommendations.filter(
          (item: unknown): item is string =>
            typeof item === "string"
        ),
      };

      setAnalysis(normalizedAnalysis);

      // Isi editor dengan pesan yang benar-benar dibuat Gemini.
      setEditedMessage(normalizedAnalysis.dispatchMessage);

      // Ambil sumber Google Search dari API.
      const sources: DispatchSource[] = Array.isArray(
        result.dispatchSources
      )
        ? result.dispatchSources.filter(
            (source: unknown): source is DispatchSource => {
              if (!source || typeof source !== "object") {
                return false;
              }

              const item = source as DispatchSource;

              return (
                typeof item.title === "string" &&
                typeof item.uri === "string" &&
                /^https?:\/\//i.test(item.uri)
              );
            }
          )
        : [];

      setDispatchSources(sources);

      setSearchQueries(
        Array.isArray(result.searchQueries)
          ? result.searchQueries.filter(
              (query: unknown): query is string =>
                typeof query === "string"
            )
          : []
      );

      setSearchGrounded(
        result.searchGrounded === true && sources.length > 0
      );
    } catch (err) {
      if (err instanceof Error && err.name === "TimeoutError") {
        setError(
          "Analisis melewati batas waktu 90 detik. Silakan coba lagi."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menghubungi Gemini."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  // =========================================
  // MESSAGE EDITOR
  // =========================================

  function resetMessage() {
    if (!analysis) return;

    setEditedMessage(analysis.dispatchMessage);
    setDraftSaved(false);
  }

  // =========================================
  // SAVE MICRO-DISPATCH DRAFT
  // =========================================

  function saveDispatchDraft() {
    if (!analysis || !editedMessage.trim() || draftSaved) {
      return;
    }

    try {
      const existing = readDispatchHistory();

      const newItem: DispatchHistoryItem = {
        id: Date.now(),
        targetRT,
        dispatchType,
        message: editedMessage.trim(),
        risk: analysis.risk,
        createdAt: new Date().toISOString(),
       status: "GENERATED",
sources: dispatchSources,
searchQueries,
analysisSource: analysisSource ?? "local",
fallbackReason,
      };

      saveDispatchHistory([newItem, ...existing]);

      setDraftSaved(true);
      setError("");
    } catch {
      setError("Gagal menyimpan draft ke Micro-Dispatch.");
    }
  }

  // =========================================
  // SCENARIO PARAMETERS
  // =========================================

  const scenarioParameters = [
    {
      label: "Rainfall Intensity",
      value: `${rainfall} mm`,
      icon: CloudRain,
      color: "text-cyan-400",
    },
    {
      label: "Water Level",
      value: `${waterLevel} cm`,
      icon: Droplets,
      color: "text-sky-400",
    },
    {
      label: "Pump Station",
      value: pumpOn ? "ON" : "OFF",
      icon: Zap,
      color: "text-emerald-400",
    },
    {
      label: "Scenario Time",
      value: `${String(hour).padStart(2, "0")}:00 WIB`,
      icon: Clock3,
      color: "text-violet-400",
    },
  ];

  // =========================================
  // PAGE RENDER
  // =========================================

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
                <BrainCircuit size={17} />

                <p className="text-xs font-semibold tracking-wider">
                  ARTIFICIAL INTELLIGENCE CENTER
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                AI Flood Prediction
              </h1>

              <p className="mt-2 text-xs text-slate-400">
                Analisis skenario, interpretasi risiko, dan kesiapsiagaan
                wilayah pilot.
              </p>
            </section>

            {/* PROTOTYPE NOTICE */}

            <section className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-4">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Prototype Analysis Mode
                </p>

                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  Gemini menganalisis parameter simulasi lokal dan dapat
                  menggunakan Google Search untuk mencari informasi
                  pendukung. Hasilnya bukan prediksi hidrologis
                  terverifikasi atau peringatan resmi.
                </p>
              </div>
            </section>

            {/* LIVE PARAMETERS */}

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="section-label">
                  CURRENT SCENARIO PARAMETERS
                </h2>

                <span className="text-[9px] text-cyan-400">
                  LIVE SIMULATION
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {scenarioParameters.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="panel p-4">
                      <Icon size={19} className={item.color} />

                      <p className="mt-4 text-[10px] text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xl font-bold text-white">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* GEMINI ANALYSIS CONTROL */}

            <section className="panel p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles size={17} className="text-cyan-400" />

                    <h2 className="text-sm font-semibold text-white">
                      Gemini Scenario Analysis
                    </h2>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Google Gemini Flash · Structured AI Analysis
                  </p>
                </div>

               <span
  className={`rounded border px-3 py-1.5 text-[9px] font-bold ${
    analysisSource === "local"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
      : analysisSource === "gemini"
        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
        : "border-cyan-500/20 bg-cyan-500/10 text-cyan-400"
  }`}
>
  {analysisSource === "local"
    ? "LOCAL FALLBACK"
    : analysisSource === "gemini"
      ? "GEMINI AI ACTIVE"
      : "READY TO ANALYZE"}
</span>
              </div>

              <button
                type="button"
                onClick={analyzeScenario}
                disabled={loading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-cyan-400/20 bg-cyan-500/10 px-4 py-3.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}

                {loading
                 ? "Sistem sedang menganalisis..."
: "Analyze Scenario"}
              </button>

              {loading && (
                <div className="mt-4 rounded-md border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                  <div className="flex items-center gap-2">
                    <Activity
                      size={16}
                      className="animate-pulse text-cyan-400"
                    />

                    <p className="text-xs font-semibold text-cyan-300">
                      Processing scenario parameters
                    </p>
                  </div>

                  <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                   Sistem sedang memproses parameter simulasi,
mencoba analisis Gemini, dan menyiapkan
analisis lokal jika layanan AI tidak tersedia.
Batas waktu tunggu 90 detik.
                  </p>
                </div>
              )}

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertCircle
                    size={15}
                    className="mt-0.5 shrink-0"
                  />

                  {error}
                </div>
              )}
            </section>

            {/* STRUCTURED ANALYSIS */}

            {analysis && (
              <section className="space-y-4">

                {/* REPORT HEADER */}

                <span
  className={`rounded border px-3 py-1.5 text-[9px] font-bold ${
    analysisSource === "local"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
      : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
  }`}
>
  {analysisSource === "local"
    ? "RULE-BASED ANALYSIS"
    : "GEMINI AI ANALYSIS"}
</span>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="section-label">
                      AI ANALYSIS REPORT
                    </h2>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Hasil analisis skenario terbaru
                    </p>
                  </div>

                  <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                    <CheckCircle2 size={13} />
                    Analysis completed
                  </span>
                </div>

                {analysisSource === "local" && (
  <div className="rounded-lg border border-amber-500/30 bg-amber-500/[0.05] p-4">
    <div className="flex items-center gap-2">
      <AlertCircle size={16} className="text-amber-400" />

      <p className="text-xs font-semibold text-amber-300">
        Local Fallback Mode
      </p>
    </div>

    <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
      Gemini API tidak tersedia. Laporan ini dibuat menggunakan
      aturan simulasi lokal RawaGuard AI, bukan hasil generasi
      Gemini dan bukan prediksi banjir aktual.
    </p>

    {fallbackReason && (
      <p className="mt-2 text-[10px] text-amber-400">
        Alasan: {fallbackReason}
      </p>
    )}
  </div>
)}

                {/* RISK CLASSIFICATION */}

                <div className="panel p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-slate-500">
                        INDICATIVE RISK CLASSIFICATION
                      </p>

                      <p className="mt-2 text-sm font-semibold text-white">
                        {analysis.riskExplanation}
                      </p>
                    </div>

                    <span
                      className={`rounded-md border px-4 py-2 text-sm font-bold ${
                        riskStyles[analysis.risk] || riskStyles.LOW
                      }`}
                    >
                      {analysis.risk}
                    </span>
                  </div>
                </div>

                {/* SUMMARY */}

                <div className="panel p-5">
                  <div className="flex items-center gap-2">
                    <Activity size={17} className="text-cyan-400" />

                    <h3 className="text-sm font-semibold text-white">
                      Ringkasan Kondisi
                    </h3>
                  </div>

                  <p className="mt-3 text-xs leading-7 text-slate-300">
                    {analysis.summary}
                  </p>
                </div>

                {/* FACTORS AND INSIGHT */}

                <div className="grid gap-4 xl:grid-cols-2">
                  <div className="panel p-5">
                    <h3 className="text-sm font-semibold text-white">
                      Faktor Utama
                    </h3>

                    <div className="mt-4 space-y-3">
                      {analysis.factors.map((factor, index) => (
                        <div key={index} className="flex gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-cyan-500/10 text-[10px] font-bold text-cyan-400">
                            {index + 1}
                          </span>

                          <p className="text-xs leading-6 text-slate-300">
                            {factor}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="panel border-cyan-500/20 p-5">
                    <div className="flex items-center gap-2">
                      <BrainCircuit
                        size={17}
                        className="text-cyan-400"
                      />

                      <h3 className="text-sm font-semibold text-white">
                        AI Insight
                      </h3>
                    </div>

                    <p className="mt-4 text-xs leading-7 text-slate-300">
                      {analysis.insight}
                    </p>
                  </div>
                </div>

                {/* RECOMMENDATIONS */}

                <div className="panel p-5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      size={17}
                      className="text-emerald-400"
                    />

                    <h3 className="text-sm font-semibold text-white">
                      Rekomendasi Kesiapsiagaan
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    {analysis.recommendations.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 rounded-md border border-slate-700/70 bg-[#0c1726] p-3"
                      >
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald-400"
                        />

                        <p className="text-xs leading-6 text-slate-300">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* GOOGLE SEARCH SOURCES */}

                <section className="panel p-5 md:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Search size={17} className="text-cyan-400" />

                      <h2 className="text-sm font-semibold text-white">
                        AI Search References
                      </h2>
                    </div>

                    <span
                      className={`rounded border px-3 py-1.5 text-[9px] font-bold ${
                        searchGrounded
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                          : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                      }`}
                    >
                     {analysisSource === "local"
  ? "SEARCH NOT USED"
  : searchGrounded
    ? "SOURCES FOUND"
    : "NO SOURCES RETURNED"}
                    </span>
                  </div>

                  <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                   {analysisSource === "local"
  ? "Analisis lokal tidak menggunakan Google Search. Tidak ada referensi eksternal yang digunakan dalam laporan ini."
  : "Referensi pendukung yang dikembalikan oleh Google Search melalui Gemini. Sumber bukan data sensor maupun bukti kondisi lapangan."}
                  </p>

                  {searchQueries.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-[10px] font-bold tracking-wider text-slate-400">
                        SEARCH QUERIES
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {searchQueries.map((query, index) => (
                          <span
                            key={`${query}-${index}`}
                            className="rounded-md border border-slate-700 bg-[#0c1726] px-3 py-2 text-[10px] text-slate-400"
                          >
                            {query}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 space-y-3">
                    {dispatchSources.length > 0 ? (
                      dispatchSources.map((source, index) => (
                        <div
                          key={`${source.uri}-${index}`}
                          className="flex items-start gap-3 rounded-md border border-slate-700/70 bg-[#0c1726] p-3"
                        >
                          <FileText
                            size={16}
                            className="mt-0.5 shrink-0 text-cyan-400"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-200">
                              {source.title}
                            </p>

                            <a
                              href={source.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 break-all text-[10px] text-cyan-400 hover:text-cyan-300"
                            >
                              Buka sumber
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-md border border-amber-500/20 bg-amber-500/[0.04] p-4">
                        <p className="text-xs text-amber-300">
                          Belum ada referensi Google Search yang
                          dikembalikan untuk analisis ini.
                        </p>

                        <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                          Jangan menganggap informasi eksternal sudah
                          terverifikasi. Operator tetap perlu memeriksa
                          sumber resmi BPBD dan BMKG.
                        </p>
                      </div>
                    )}
                  </div>
                </section>

                {/* MICRO-DISPATCH GENERATOR */}

                <section className="panel p-5 md:p-6">
                  <div className="flex items-center gap-2">
                    <Send size={18} className="text-emerald-400" />

                    <h2 className="text-sm font-semibold text-white">
                      Generate Micro-Dispatch Draft
                    </h2>
                  </div>

                  <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                    Draft pesan dibuat berdasarkan hasil analisis sistem.
Operator dapat memeriksa dan mengedit isi pesan
sebelum menyimpan ke Micro-Dispatch.
                  </p>

                  {/* CHANNEL SELECTOR */}

                  <div className="mt-5">
                    <p className="mb-3 text-[10px] font-bold tracking-wider text-slate-400">
                      PILIH CHANNEL KOMUNIKASI
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {(["internal", "public"] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setDispatchType(type);
                            setDraftSaved(false);
                          }}
                          className={`rounded-lg border p-4 text-left transition ${
                            dispatchType === type
                              ? "border-cyan-500/40 bg-cyan-500/10"
                              : "border-slate-700 bg-[#0c1726] hover:border-slate-500"
                          }`}
                        >
                          <p className="text-xs font-bold text-white">
                            {type === "internal"
                              ? "Internal Dispatch"
                              : "Public Dispatch"}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-500">
                            {type === "internal"
                              ? "Koordinasi operator dan pengurus RT"
                              : "Informasi kesiapsiagaan untuk warga"}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* TARGET RT */}

                  <div className="mt-5">
                    <p className="mb-3 text-[10px] font-bold tracking-wider text-slate-400">
                      TARGET WILAYAH
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      {["RT 12", "RT 16"].map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => {
                            setTargetRT(rt);
                            setDraftSaved(false);
                          }}
                          className={`rounded-md border px-4 py-3 text-xs font-semibold transition ${
                            targetRT === rt
                              ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-300"
                              : "border-slate-700 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          {rt} · RW 04
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI MESSAGE EDITOR */}

                  <div className="mt-5 rounded-md border border-cyan-500/20 bg-[#0c1726] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles
                          size={15}
                          className="text-cyan-400"
                        />

                        <p className="text-[10px] font-bold tracking-wider text-slate-300">
                          {analysisSource === "local"
  ? "LOCAL GENERATED MESSAGE"
  : "GEMINI GENERATED MESSAGE"}
                        </p>
                      </div>

                      <span className="text-[9px] font-bold text-cyan-400">
                        EDITABLE
                      </span>
                    </div>

                    <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                    {analysisSource === "local"
  ? "Pesan dihasilkan menggunakan aturan lokal. Operator dapat menyesuaikan isi sebelum disimpan."
  : "Pesan dihasilkan oleh Gemini. Operator dapat menyesuaikan isi sebelum disimpan."}
                    </p>

                    <textarea
                      value={editedMessage}
                      onChange={(event) => {
                        setEditedMessage(event.target.value);
                        setDraftSaved(false);
                      }}
                      rows={14}
                      maxLength={10000}
                      className="mt-4 w-full resize-y rounded-md border border-slate-700 bg-[#09111f] p-4 text-xs leading-7 text-slate-300 outline-none transition placeholder:text-slate-600 focus:border-cyan-500/50"
                      placeholder="Pesan hasil Gemini akan tampil di sini..."
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[10px] text-slate-500">
                        {editedMessage.length} karakter
                      </span>

                      <button
                        type="button"
                        onClick={resetMessage}
                        disabled={
                          editedMessage === analysis.dispatchMessage
                        }
                        className="flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-[10px] font-semibold text-slate-400 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <RotateCcw size={12} />
                        Reset AI Message
                      </button>
                    </div>
                  </div>

                  {/* DRAFT INFORMATION */}

                  <div className="mt-5 rounded-md border border-slate-700 bg-[#0c1726] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-slate-400">
                        DRAFT INFORMATION
                      </p>

                      <span className="text-[9px] font-bold text-cyan-400">
                        {analysisSource === "local"
  ? "GENERATED BY LOCAL RULES"
  : "GENERATED BY GEMINI AI"} 
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-300">
                      {targetRT} · RW 04
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {dispatchType === "internal"
                        ? "Internal Dispatch"
                        : "Public Dispatch"}
                    </p>

                    <p className="mt-3 text-[10px] text-slate-500">
                      Kategori risiko indikatif: {analysis.risk}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Referensi sumber: {dispatchSources.length}
                    </p>
                  </div>

                  {/* SAVE DRAFT */}

                  <button
                    type="button"
                    onClick={saveDispatchDraft}
                    disabled={!editedMessage.trim() || draftSaved}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send size={15} />

                    {draftSaved
                      ? "Draft Berhasil Disimpan"
                      : "Kirim Draft ke Micro-Dispatch"}
                  </button>

                  {draftSaved && (
                    <div className="mt-3 rounded-md border border-emerald-500/20 bg-emerald-500/[0.04] p-3">
                      <p className="text-center text-[10px] text-emerald-400">
                        Draft berhasil disimpan. Buka halaman
                        Micro-Dispatch untuk melakukan review dan
                        approval.
                      </p>
                    </div>
                  )}

                  {/* HUMAN REVIEW NOTICE */}

                  <div className="mt-4 rounded-md border border-amber-500/20 bg-amber-500/[0.04] p-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        size={15}
                        className="text-amber-400"
                      />

                      <p className="text-[10px] font-semibold text-amber-300">
                        Human Review Required
                      </p>
                    </div>

                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                      Draft belum dikirim kepada warga. Operator wajib
                      memeriksa pesan dan referensi sumber sebelum
                      persetujuan dan distribusi.
                    </p>
                  </div>
                </section>
              </section>
            )}

            {/* EMPTY STATE */}

            {!analysis && !loading && !error && (
              <section className="panel rounded-lg border-dashed p-10 text-center">
                <BrainCircuit
                  size={34}
                  className="mx-auto text-slate-600"
                />

                <p className="mt-3 text-sm font-semibold text-slate-300">
                  Awaiting Scenario Analysis
                </p>

                <p className="mt-2 text-[10px] text-slate-500">
                  Jalankan analisis untuk menghasilkan laporan AI dan
                  draft Micro-Dispatch.
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

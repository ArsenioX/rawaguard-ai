"use client";

import { useState } from "react";
import { Check, ChevronDown, FilePlus2, Send } from "lucide-react";

import { useSimulation } from "@/context/SimulationContext";
import { generateLocalAnalysis, type AnalysisResult } from "@/lib/analysis";
import {
  changeDispatchHistory,
  useDispatchHistory,
  type DispatchHistoryItem,
  type DispatchStatus,
} from "@/lib/dispatch-storage";
import { channelLabel, riskTone, statusLabel } from "@/lib/labels";

const STEPS: DispatchStatus[] = ["GENERATED", "REVIEWED", "APPROVED", "DISTRIBUTED"];
const TARGETS = ["RT 12 & RT 16", "RT 12", "RT 16"];
const field = "min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3";

export default function DispatchPanel() {
  const { scenario } = useSimulation();
  const history = useDispatchHistory();
  const [target, setTarget] = useState(TARGETS[0]);
  const [channel, setChannel] = useState<"internal" | "public">("internal");
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const save = (change: Parameters<typeof changeDispatchHistory>[0]) => {
    const saved = changeDispatchHistory(change);
    setError(saved ? "" : "Peramban menolak menyimpan data.");
  };
  const edit = (id: number, changes: Partial<DispatchHistoryItem>) =>
    save((items) =>
      items.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );

  async function createDraft() {
    setLoading(true);
    let result: AnalysisResult;
    let source: "llm" | "local" = "local";
    let reason = "";

    try {
      const response = await fetch("/api/ai-prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scenario),
        signal: AbortSignal.timeout(45_000),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.analysis) {
        result = data.analysis;
        source = data.fallback ? "local" : "llm";
        reason = data.fallbackReason ?? "";
      } else {
        result = generateLocalAnalysis(scenario);
        reason = data?.error ?? "Server tidak dapat memproses permintaan.";
      }
    } catch {
      result = generateLocalAnalysis(scenario);
      reason = "Server tidak dapat dihubungi.";
    }

    const id = Date.now();
    save((items) => [
      {
        id,
        targetRT: target,
        dispatchType: channel,
        message: `Kepada: pengurus ${target}, RW 04\n\n${result.dispatchMessage}`,
        risk: result.risk,
        createdAt: new Date(id).toISOString(),
        status: "GENERATED",
        analysisSource: source,
        fallbackReason: reason,
      },
      ...items,
    ]);
    setOpenId(id);
    setLoading(false);
  }

  return (
    <section className="panel p-5" aria-labelledby="judul-pesan">
      <h2 id="judul-pesan" className="text-lg font-bold">
        Pesan Mikro (Micro-Dispatch)
      </h2>
      <p className="text-sm text-ink-muted">
        Buat draf, tinjau, setujui, lalu kirim. Tidak ada pesan yang terkirim
        otomatis.
      </p>

      <div className="no-print mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm font-semibold">
          Tujuan
          <select className={`mt-1 ${field}`} value={target} onChange={(e) => setTarget(e.target.value)}>
            {TARGETS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Jenis pesan
          <select className={`mt-1 ${field}`} value={channel} onChange={(e) => setChannel(e.target.value as "internal" | "public")}>
            <option value="internal">Internal (pengurus RT)</option>
            <option value="public">Publik (warga)</option>
          </select>
        </label>
        <button type="button" className="btn btn-primary" onClick={createDraft} disabled={loading}>
          <FilePlus2 size={18} />
          {loading ? "Menyusun…" : "Buat draf"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-risk-severe-soft px-3 py-2 text-risk-severe">
          {error}
        </p>
      )}

      {history.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line-strong p-5 text-center text-ink-muted">
          Belum ada pesan. Pilih tujuan lalu tekan &quot;Buat draf&quot;.
        </p>
      ) : (
        <ul className="mt-4 max-h-[640px] divide-y divide-line overflow-y-auto border-y border-line print:max-h-none">
          {history.map((item) => {
            const open = openId === item.id;
            const step = STEPS.indexOf(item.status);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 py-2 text-left"
                >
                  <span className="font-bold">{item.targetRT}</span>
                  <span className="text-sm text-ink-muted">
                    {channelLabel(item.dispatchType)} ·{" "}
                    {new Date(item.createdAt).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                  <span className={`ml-auto rounded px-2 py-0.5 text-xs font-bold ${riskTone(item.risk)}`}>
                    {item.risk}
                  </span>
                  <span className="rounded border border-line-strong px-2 py-0.5 text-xs font-bold">
                    {statusLabel(item.status)}
                  </span>
                  <ChevronDown size={16} className={open ? "rotate-180" : ""} />
                </button>

                {open && (
                  <div className="space-y-3 pb-4">
                    <ol className="grid grid-cols-4 gap-1 text-center text-xs font-semibold">
                      {STEPS.map((status, index) => (
                        <li
                          key={status}
                          aria-current={index === step ? "step" : undefined}
                          className={`rounded border-t-4 py-1 ${
                            index <= step ? "border-brand bg-brand-soft" : "border-line text-ink-muted"
                          }`}
                        >
                          {statusLabel(status)}
                        </li>
                      ))}
                    </ol>

                    {item.status === "GENERATED" ? (
                      <textarea
                        aria-label="Isi pesan"
                        rows={11}
                        maxLength={10000}
                        className="w-full rounded-lg border border-line-strong p-3 text-sm"
                        value={item.message}
                        onChange={(e) => edit(item.id, { message: e.target.value })}
                      />
                    ) : (
                      <p className="whitespace-pre-wrap rounded-lg bg-surface-muted p-3 text-sm">
                        {item.message}
                      </p>
                    )}

                    <p className="text-xs text-ink-muted">
                      Disusun oleh{" "}
                      {item.analysisSource === "local" ? "rumus lokal" : "model bahasa"}.
                      {item.fallbackReason && ` ${item.fallbackReason}`}
                    </p>

                    <div className="no-print flex flex-wrap gap-2">
                      {item.status === "GENERATED" && (
                        <button type="button" className="btn btn-primary" disabled={!item.message.trim()} onClick={() => edit(item.id, { status: "REVIEWED" })}>
                          <Check size={18} /> Sudah saya tinjau
                        </button>
                      )}
                      {item.status === "REVIEWED" && (
                        <button type="button" className="btn btn-primary" onClick={() => edit(item.id, { status: "APPROVED" })}>
                          <Check size={18} /> Setujui
                        </button>
                      )}
                      {item.status === "APPROVED" && (
                        <>
                          <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(item.message)}`}>
                            <Send size={18} /> Buka WhatsApp
                          </a>
                          <button type="button" className="btn" onClick={() => edit(item.id, { status: "DISTRIBUTED" })}>
                            Tandai sudah terkirim
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

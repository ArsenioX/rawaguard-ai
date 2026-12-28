// Label dan gaya tampilan.
import { indonesiakanKategori } from "./waterBalance.ts";

const TONES: Record<string, string> = {
  RENDAH: "bg-risk-low-soft text-risk-low",
  SEDANG: "bg-risk-moderate-soft text-risk-moderate",
  TINGGI: "bg-risk-high-soft text-risk-high",
  "SANGAT TINGGI": "bg-risk-severe-soft text-risk-severe",
};

// Status disimpan sebagai kode; hanya labelnya yang diterjemahkan.
const STATUS_LABELS: Record<string, string> = {
  GENERATED: "Draf",
  REVIEWED: "Ditinjau",
  APPROVED: "Disetujui",
  DISTRIBUTED: "Terkirim",
};

export const riskTone = (kategori: string) =>
  TONES[indonesiakanKategori(kategori)] ?? "bg-surface-muted text-ink";

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;

export const channelLabel = (type: "internal" | "public") =>
  type === "public" ? "Publik" : "Internal";

export const SIMULATION_LABEL =
  "Asumsi Model — Sensor Lapangan Belum Terhubung";

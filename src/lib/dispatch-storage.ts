"use client";

import { useMemo, useSyncExternalStore } from "react";

import { indonesiakanKategori } from "@/lib/waterBalance";

export type DispatchStatus =
  | "GENERATED"
  | "REVIEWED"
  | "APPROVED"
  | "DISTRIBUTED";

export type DispatchHistoryItem = {
  id: number;
  targetRT: string;
  dispatchType: "internal" | "public";
  message: string;
  risk: string;
  createdAt: string;
  status: DispatchStatus;
  // "gemini" hanya ada pada catatan lama.
  analysisSource?: "llm" | "gemini" | "local";
  fallbackReason?: string;
};

const STORAGE_KEY = "rawaguard-dispatch-history";
const STORAGE_EVENT = "rawaguard-dispatch-updated";

function parse(raw: string): DispatchHistoryItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Catatan lama bisa memuat kategori berbahasa Inggris.
    return parsed.map((item: DispatchHistoryItem) => ({
      ...item,
      risk: indonesiakanKategori(String(item.risk ?? "")),
      message: indonesiakanKategori(String(item.message ?? "")),
    }));
  } catch {
    return [];
  }
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function useDispatchHistory() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => "[]");
  return useMemo(() => parse(raw), [raw]);
}

// Mengembalikan false bila peramban menolak penyimpanan.
export function changeDispatchHistory(
  change: (items: DispatchHistoryItem[]) => DispatchHistoryItem[]
) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(change(parse(getSnapshot())))
    );
    window.dispatchEvent(new Event(STORAGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

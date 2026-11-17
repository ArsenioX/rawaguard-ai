
export type DispatchStatus =
  | "GENERATED"
  | "REVIEWED"
  | "APPROVED"
  | "DISTRIBUTED";

  export type DispatchSource = {
  title: string;
  uri: string;
};

export type DispatchHistoryItem = {
  id: number;
  targetRT: string;
  dispatchType: "internal" | "public";
  message: string;
  risk: string;
  createdAt: string;
  status: DispatchStatus;
  sources?: DispatchSource[];
  searchQueries?: string[];
};

const STORAGE_KEY = "rawaguard-dispatch-history";
const STORAGE_EVENT = "rawaguard-dispatch-updated";

export function readDispatchHistory(): DispatchHistoryItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error("Gagal membaca dispatch history.");
    return [];
  }
}

export function saveDispatchHistory(
  history: DispatchHistoryItem[]
) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    console.error("Gagal menyimpan dispatch history.");
  }
}

export function subscribeDispatchHistory(
  callback: () => void
) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

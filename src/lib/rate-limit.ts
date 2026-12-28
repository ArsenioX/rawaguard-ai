import "server-only";

// Jendela geser di memori. Berlaku per proses server: jika aplikasi dijalankan
// pada banyak instance/serverless, gunakan penyimpanan bersama (mis. Redis).
const WINDOW_MS = 60_000;
const MAX_KEYS = 5_000;
const hits = new Map<string, number[]>();

export function takeToken(key: string, limit: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  const allowed = recent.length < limit;

  if (allowed) recent.push(now);

  // Sisipkan ulang agar urutan Map = urutan pemakaian terakhir.
  hits.delete(key);
  hits.set(key, recent);

  if (hits.size > MAX_KEYS) {
    hits.delete(hits.keys().next().value as string);
  }

  return {
    allowed,
    retryAfter: allowed ? 0 : Math.ceil((recent[0] + WINDOW_MS - now) / 1000),
  };
}

// Header IP hanya dapat dipercaya bila diisi reverse proxy / platform hosting.
// Entri paling kanan X-Forwarded-For adalah yang ditambahkan proxy terdekat.
export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim() || "tidak-diketahui";

  return ip.slice(0, 64);
}

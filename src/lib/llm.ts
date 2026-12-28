import "server-only";

import type { AnalysisResult } from "@/lib/analysis";
import {
  hitungNeracaAir,
  indonesiakanKategori,
  type ParameterSkenario,
} from "@/lib/waterBalance";

// Klien minimal untuk endpoint Chat Completions yang kompatibel dengan OpenAI.
const DEFAULT_BASE_URL = "https://llm.iforteai.app/v1";
const TIMEOUT_MS = 30_000;
const DEFAULT_MODEL = "qwen4-35b-a3b";

export const llmModel = () => process.env.LLM_MODEL?.trim() || DEFAULT_MODEL;

export class LlmError extends Error {}

// Parameter resmi iForte.AI untuk mode "thinking off" (balasan cepat).
// Untuk fetch, isi `extra_body` pada SDK openai dikirim di level teratas.
const SAMPLING = {
  temperature: 0.7,
  top_p: 0.8,
  top_k: 20,
  presence_penalty: 1.5,
  chat_template_kwargs: { enable_thinking: false },
};

// Sesuai tabel kode error iForte.AI.
const ERROR_MESSAGES: Record<number, string> = {
  400: "Permintaan ke model bahasa tidak valid (400).",
  401: "API key model bahasa kosong atau salah (401).",
  403: "API key model bahasa dinonaktifkan atau kedaluwarsa (403).",
  404: "URL atau nama model tidak ditemukan (404).",
  429: "Layanan model bahasa mencapai batas pemakaian (429).",
  503: "Model bahasa sedang tidak tersedia (503).",
};
const RETRY_DELAYS_MS = [1_000, 3_000];

const SYSTEM_PROMPT = `Kamu asisten prototipe RawaGuard AI. Jelaskan sebuah skenario SIMULASI banjir dalam Bahasa Indonesia.
Aturan:
- WAJIB: seluruh teks ditulis 100% dalam Bahasa Indonesia dengan aksara Latin.
- DILARANG KERAS memakai aksara Mandarin/Tionghoa atau aksara non-Latin apa pun (termasuk Jepang, Korea, Arab, Kiril), walaupun hanya satu karakter. Contoh: tulis "diperhatikan", bukan "注意".
- Pertahankan kategori risiko yang diberikan.
- Jangan menganggap angka sebagai pengukuran sensor; sensor lapangan belum terhubung.
- Jangan mengarang kondisi lapangan, sumber, tautan, ramalan, atau waktu kedatangan banjir.
- Jangan memberi perintah evakuasi.
- Arahkan pembaca ke informasi resmi BMKG dan BPBD DKI Jakarta.
Balas hanya dengan satu objek JSON tanpa Markdown:
{"summary": string (maks 2 kalimat), "riskExplanation": string (maks 2 kalimat), "factors": string[] (2-4 butir), "insight": string (maks 3 kalimat), "recommendations": string[] (3 butir), "dispatchMessage": string (draf pesan untuk pengurus RT)}`;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= 4000;

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.length <= 8 &&
  value.every(isText);

function parseAnalysis(content: string, risk: string): AnalysisResult | null {
  // Toleransi terhadap blok ```json``` pembungkus.
  const raw = content.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!data || typeof data !== "object") return null;

  const {
    summary,
    riskExplanation,
    insight,
    factors,
    recommendations,
    dispatchMessage,
  } = data;

  if (
    !isText(summary) ||
    !isText(riskExplanation) ||
    !isText(insight) ||
    !isText(dispatchMessage) ||
    !isTextList(factors) ||
    !isTextList(recommendations)
  ) {
    return null;
  }

  // Model kadang menulis kategori dalam bahasa Inggris.
  return {
    risk,
    summary: indonesiakanKategori(summary),
    riskExplanation: indonesiakanKategori(riskExplanation),
    insight: indonesiakanKategori(insight),
    factors: factors.map(indonesiakanKategori),
    recommendations: recommendations.map(indonesiakanKategori),
    // Label simulasi selalu ada, apa pun keluaran model.
    dispatchMessage: `[SIMULASI - bukan peringatan resmi]\n\n${indonesiakanKategori(dispatchMessage)}`,
  };
}

export async function requestLlmAnalysis(
  scenario: ParameterSkenario,
  apiKey: string
): Promise<AnalysisResult> {
  const baseUrl = (process.env.LLM_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(
    /\/+$/,
    ""
  );
  const { mukaAir, kategori } = hitungNeracaAir(scenario);

  const body = {
    model: llmModel(),
    ...SAMPLING,
    max_tokens: 1500,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          `Intensitas hujan simulasi: ${scenario.intensitas} mm/jam`,
          `Durasi hujan simulasi: ${scenario.durasi} jam`,
          `Pompa aktif: ${scenario.jumlahPompa} unit x ${scenario.kapasitasPompa} liter/detik`,
          `Tinggi muka air simulasi: ${mukaAir} cm`,
          "Wilayah pilot: RT 12 dan RT 16, RW 04, Rawa Buaya",
          `Kategori risiko: ${kategori}`,
        ].join("\n"),
      },
    ],
  };

  // Satu batas waktu untuk seluruh percobaan agar antarmuka tidak menunggu lama.
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const send = (payload: object) =>
    fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal,
    });

  // `response_format` tidak disebut di dokumentasi iForte.AI: bila ditolak
  // dengan 400, ulangi tanpa parameter tersebut.
  let request: object = {
    ...body,
    response_format: { type: "json_object" },
  };
  let response = await send(request);

  if (response.status === 400) {
    request = body;
    response = await send(request);
  }

  // Hanya 503 (sementara) yang diulang, dengan jeda makin panjang.
  for (const delay of RETRY_DELAYS_MS) {
    if (response.status !== 503) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    response = await send(request);
  }

  if (!response.ok) {
    throw new LlmError(
      ERROR_MESSAGES[response.status] ??
        `Layanan model bahasa menolak permintaan (HTTP ${response.status}).`
    );
  }

  const payload = await response.json().catch(() => null);
  const content = payload?.choices?.[0]?.message?.content;
  const analysis =
    typeof content === "string" ? parseAnalysis(content, kategori) : null;

  if (!analysis) {
    throw new LlmError("Format respons model bahasa tidak valid.");
  }

  return analysis;
}

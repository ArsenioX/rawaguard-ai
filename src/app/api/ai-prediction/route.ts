import { NextRequest, NextResponse } from "next/server";

import { generateLocalAnalysis, type AnalysisResult } from "@/lib/analysis";
import { bersihkanAnalisis } from "@/lib/bersihkanTeks";
import { LlmError, llmModel, requestLlmAnalysis } from "@/lib/llm";
import { LIMITS, type ParameterSkenario } from "@/lib/waterBalance";
import { clientIp, takeToken } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 1024;
const REQUESTS_PER_IP = 10;
// Batas biaya total bila IP dipalsukan atau tersebar.
const LLM_CALLS_PER_MINUTE = 60;

function errorResponse(
  status: number,
  error: string,
  headers?: Record<string, string>
) {
  return NextResponse.json({ success: false, error }, { status, headers });
}

// Membaca body dengan batas ukuran nyata; Content-Length saja tidak dipercaya.
async function readLimitedBody(request: NextRequest) {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString("utf8");
}

// Muka air dihitung server dari skenario; nilai dari klien tidak dipercaya.
function parseScenario(raw: string): ParameterSkenario | null {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) return null;

  const keys = Object.keys(LIMITS) as (keyof ParameterSkenario)[];
  const input = body as Record<string, unknown>;

  if (Object.keys(input).length !== keys.length) return null;

  const valid = keys.every((key) => {
    const value = input[key];
    return (
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= LIMITS[key].min &&
      value <= LIMITS[key].max
    );
  });

  return valid ? (input as ParameterSkenario) : null;
}

function success(
  analysis: AnalysisResult,
  startedAt: number,
  fallbackReason?: string
) {
  return NextResponse.json({
    success: true,
    model: fallbackReason ? "local-rule-based" : llmModel(),
    fallback: Boolean(fallbackReason),
    fallbackReason,
    analysis,
    durationMs: Date.now() - startedAt,
  });
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();

  const limit = takeToken(`ip:${clientIp(request.headers)}`, REQUESTS_PER_IP);
  if (!limit.allowed) {
    return errorResponse(
      429,
      `Terlalu banyak permintaan. Coba lagi dalam ${limit.retryAfter} detik.`,
      { "Retry-After": String(limit.retryAfter) }
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return errorResponse(415, "Content-Type harus application/json.");
  }

  const raw = await readLimitedBody(request).catch(() => "");
  if (raw === null) {
    return errorResponse(413, "Ukuran input melebihi batas.");
  }

  const scenario = parseScenario(raw);
  if (!scenario) {
    return errorResponse(400, "Parameter simulasi tidak valid.");
  }

  const fallback = (reason: string) => {
    console.warn(`[RawaGuard] Memakai analisis lokal: ${reason}`);
    return success(generateLocalAnalysis(scenario), startedAt, reason);
  };

  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) {
    return fallback("Layanan model bahasa belum dikonfigurasi.");
  }

  if (!takeToken("llm:global", LLM_CALLS_PER_MINUTE).allowed) {
    return fallback("Kuota model bahasa per menit sedang penuh.");
  }

  try {
    // Aksara non-Latin dibuang sebelum teks dikirim ke frontend.
    const analysis = bersihkanAnalisis(
      await requestLlmAnalysis(scenario, apiKey)
    );
    return analysis
      ? success(analysis, startedAt)
      : fallback("Jawaban model bahasa tidak memakai Bahasa Indonesia.");
  } catch (error) {
    return fallback(
      error instanceof LlmError
        ? error.message
        : "Layanan model bahasa tidak dapat dihubungi."
    );
  }
}

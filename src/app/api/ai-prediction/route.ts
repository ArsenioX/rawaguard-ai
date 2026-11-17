
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const MODEL_NAME = "gemini-3.5-flash-lite";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type DispatchSource = {
  title: string;
  uri: string;
};

type AnalysisResult = {
  summary: string;
  risk: string;
  riskExplanation: string;
  factors: string[];
  insight: string;
  recommendations: string[];
  dispatchMessage: string;
};

type SimulationParameters = {
  rainfall: number;
  waterLevel: number;
  pumpOn: boolean;
  hour: number;
  risk: string;
};

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0
  );
}

function parseJsonResponse(raw: string): AnalysisResult | null {
  try {
    const parsed = JSON.parse(raw);

    if (
      typeof parsed.summary !== "string" ||
      typeof parsed.riskExplanation !== "string" ||
      typeof parsed.insight !== "string" ||
      typeof parsed.dispatchMessage !== "string" ||
      !Array.isArray(parsed.factors) ||
      !Array.isArray(parsed.recommendations)
    ) {
      return null;
    }

    return {
      summary: parsed.summary,
      riskExplanation: parsed.riskExplanation,
      insight: parsed.insight,
      dispatchMessage: parsed.dispatchMessage,
      risk: "",
      factors: cleanStringArray(parsed.factors),
      recommendations: cleanStringArray(parsed.recommendations),
    };
  } catch {
    return null;
  }
}

// =========================================
// SYSTEM RISK CLASSIFICATION
// =========================================

function classifyRisk(waterLevel: number): string {
  if (waterLevel >= 200) return "VERY HIGH";
  if (waterLevel >= 150) return "HIGH";
  if (waterLevel >= 100) return "MODERATE";

  return "LOW";
}

// =========================================
// LOCAL FALLBACK ANALYSIS
// =========================================

function generateLocalAnalysis(
  params: SimulationParameters
): AnalysisResult {
  const { rainfall, waterLevel, pumpOn, hour, risk } = params;

  const riskLabels: Record<string, string> = {
    LOW: "Rendah",
    MODERATE: "Sedang",
    HIGH: "Tinggi",
    "VERY HIGH": "Sangat Tinggi",
  };

  const riskLabel = riskLabels[risk] ?? risk;

  const factors: string[] = [];

  factors.push(
    `Curah hujan pada skenario simulasi sebesar ${rainfall} mm.`
  );

  factors.push(
    `Tinggi muka air pada skenario simulasi sebesar ${waterLevel} cm.`
  );

  factors.push(
    pumpOn
      ? "Status pompa dalam simulasi adalah ON."
      : "Status pompa dalam simulasi adalah OFF."
  );

  let summary = "";

  if (risk === "VERY HIGH") {
    summary =
      "Skenario menunjukkan kategori risiko sangat tinggi berdasarkan ambang tinggi muka air yang ditetapkan dalam sistem. Parameter ini merupakan data simulasi dan bukan pengukuran kondisi lapangan.";
  } else if (risk === "HIGH") {
    summary =
      "Skenario menunjukkan kategori risiko tinggi berdasarkan ambang tinggi muka air yang ditetapkan dalam sistem. Hasil ini hanya menggambarkan kondisi simulasi prototype.";
  } else if (risk === "MODERATE") {
    summary =
      "Skenario menunjukkan kategori risiko sedang berdasarkan ambang tinggi muka air yang ditetapkan dalam sistem. Parameter yang ditampilkan bukan hasil pengukuran lapangan.";
  } else {
    summary =
      "Skenario menunjukkan kategori risiko rendah berdasarkan ambang tinggi muka air yang ditetapkan dalam sistem. Hasil ini tetap merupakan simulasi dan bukan jaminan kondisi lapangan.";
  }

  const riskExplanation =
    `Kategori ${riskLabel} ditentukan berdasarkan tinggi muka air simulasi sebesar ${waterLevel} cm. ` +
    "Klasifikasi ini menggunakan aturan internal prototype dan tidak menggambarkan prediksi banjir aktual.";

  let insight = "";

  if (risk === "VERY HIGH" || risk === "HIGH") {
    insight =
      "Operator dapat meninjau kembali parameter simulasi, memeriksa status infrastruktur yang ditampilkan, serta memastikan informasi kesiapsiagaan melalui sumber resmi. Jangan menggunakan hasil simulasi ini sebagai dasar tunggal keputusan lapangan.";
  } else if (risk === "MODERATE") {
    insight =
      "Operator dapat memantau perubahan parameter simulasi dan memastikan informasi kesiapsiagaan tersedia. Kondisi aktual harus diverifikasi melalui petugas dan sumber resmi.";
  } else {
    insight =
      "Parameter simulasi saat ini berada pada kategori rendah menurut aturan prototype. Pemantauan dan verifikasi informasi resmi tetap diperlukan.";
  }

  const recommendations = [
    "Periksa kembali parameter simulasi dan status perangkat pada dashboard.",
    "Pastikan jalur komunikasi antara pengurus RT dan petugas terkait dapat digunakan.",
    "Pantau informasi dan arahan resmi dari BPBD DKI Jakarta serta BMKG."
  ];

  if (!pumpOn) {
    recommendations[0] =
      "Periksa status pompa pada skenario dan pastikan kondisi perangkat diverifikasi oleh petugas berwenang.";
  }

  const dispatchMessage =
    `[SIMULASI PROTOTYPE RAWAGUARD AI]\n\n` +
    `Informasi untuk pengurus RT 12 dan RT 16, RW 04.\n\n` +
    `Kategori sistem: ${riskLabel}\n` +
    `Curah hujan simulasi: ${rainfall} mm\n` +
    `Tinggi muka air simulasi: ${waterLevel} cm\n` +
    `Status pompa simulasi: ${pumpOn ? "ON" : "OFF"}\n` +
    `Waktu skenario: ${String(hour).padStart(2, "0")}:00 WIB\n\n` +
    `Informasi ini merupakan hasil simulasi prototype RawaGuard AI, bukan peringatan banjir resmi dan bukan pengukuran kondisi lapangan.\n\n` +
    `Mohon pengurus RT tetap memantau informasi resmi dari BPBD DKI Jakarta dan BMKG serta mengikuti arahan petugas berwenang.\n\n` +
    `Pesan ini merupakan draft simulasi dan memerlukan pemeriksaan manusia sebelum digunakan.`;

  return {
    summary,
    risk,
    riskExplanation,
    factors,
    insight,
    recommendations,
    dispatchMessage,
  };
}

// =========================================
// FALLBACK RESPONSE
// =========================================

function createFallbackResponse(
  params: SimulationParameters,
  startedAt: number,
  reason: string
) {
  console.warn(`[RawaGuard] Menggunakan fallback lokal: ${reason}`);

  const analysis = generateLocalAnalysis(params);

  return NextResponse.json({
    success: true,

    model: "local-rule-based",

    fallback: true,

    fallbackReason: reason,

    analysis,

    dispatchSources: [],

    searchQueries: [],

    searchGrounded: false,

    parameters: {
      rainfall: params.rainfall,
      waterLevel: params.waterLevel,
      pumpOn: params.pumpOn,
      hour: params.hour,
    },

    durationMs: Date.now() - startedAt,
  });
}

// =========================================
// MAIN API
// =========================================

export async function POST(request: NextRequest) {
  const startedAt = Date.now();

  try {
    // =========================================
    // REQUEST VALIDATION
    // =========================================

    const body = await request.json();

    const { rainfall, waterLevel, pumpOn, hour } = body;

    if (
      typeof rainfall !== "number" ||
      !Number.isFinite(rainfall) ||
      rainfall < 0 ||
      rainfall > 150 ||
      typeof waterLevel !== "number" ||
      !Number.isFinite(waterLevel) ||
      waterLevel < 0 ||
      waterLevel > 250 ||
      typeof pumpOn !== "boolean" ||
      typeof hour !== "number" ||
      !Number.isInteger(hour) ||
      hour < 0 ||
      hour > 23
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Parameter simulasi tidak valid.",
        },
        { status: 400 }
      );
    }

    // =========================================
    // SYSTEM RISK CLASSIFICATION
    // =========================================

    const risk = classifyRisk(waterLevel);

    const params: SimulationParameters = {
      rainfall,
      waterLevel,
      pumpOn,
      hour,
      risk,
    };

    // =========================================
    // API KEY VALIDATION
    // =========================================

    if (!process.env.GEMINI_API_KEY) {
      return createFallbackResponse(
        params,
        startedAt,
        "API key Gemini belum dikonfigurasi."
      );
    }

    // =========================================
    // GEMINI PROMPT
    // =========================================

    const prompt = `
Kamu adalah AI Assistant untuk sistem prototype RawaGuard AI.

TUGAS UTAMA:
1. Menganalisis parameter simulasi.
2. Menjelaskan faktor yang memengaruhi kategori risiko.
3. Menyusun insight untuk operator.
4. Menyusun rekomendasi kesiapsiagaan.
5. Membuat draft pesan Micro-Dispatch.

DATA SIMULASI:
Curah hujan: ${rainfall} mm
Tinggi muka air: ${waterLevel} cm
Status pompa: ${pumpOn ? "ON" : "OFF"}
Waktu skenario: ${String(hour).padStart(2, "0")}:00 WIB
Wilayah pilot: RT 12 dan RT 16, RW 04, Rawa Buaya
Kategori sistem: ${risk}

ATURAN ANALISIS:
- Pertahankan kategori sistem ${risk}.
- Semua isi menggunakan Bahasa Indonesia.
- Jangan menganggap parameter simulasi sebagai pengukuran lapangan.
- Jangan mengarang kondisi lapangan.
- Jangan membuat prediksi hidrologis.
- Jangan membuat estimasi waktu kedatangan banjir atau ETA.
- Jangan menyatakan bahwa banjir pasti terjadi.
- Jangan memberikan instruksi evakuasi berdasarkan simulasi.
- Jelaskan bahwa hasil analisis merupakan simulasi prototype.

ATURAN GOOGLE SEARCH:
Gunakan Google Search untuk mencari informasi pendukung kesiapsiagaan jika diperlukan.

Prioritaskan sumber resmi:
- BMKG: bmkg.go.id
- BPBD DKI Jakarta: bpbd.jakarta.go.id
- BNPB: bnpb.go.id
- Pemerintah Provinsi DKI Jakarta: jakarta.go.id

Jangan mengarang hasil pencarian, judul, tanggal, atau tautan sumber.

ATURAN MICRO-DISPATCH:
- Ditujukan kepada pengurus atau warga RT sesuai konteks.
- Menggunakan bahasa yang jelas dan mudah dipahami.
- Tidak menimbulkan kepanikan.
- Menjelaskan konteks simulasi.
- Memuat langkah kesiapsiagaan yang relevan.
- Mengarahkan penerima untuk memantau informasi resmi.
- Tidak menyampaikan estimasi kedatangan banjir.
- Tidak mengeluarkan perintah evakuasi.

FORMAT OUTPUT:
Kembalikan JSON valid saja dengan properti:

{
  "summary": "Ringkasan analisis maksimal 2 kalimat",
  "riskExplanation": "Penjelasan kategori risiko maksimal 2 kalimat",
  "factors": [
    "Faktor pertama",
    "Faktor kedua"
  ],
  "insight": "Insight untuk operator maksimal 3 kalimat",
  "recommendations": [
    "Rekomendasi pertama",
    "Rekomendasi kedua",
    "Rekomendasi ketiga"
  ],
  "dispatchMessage": "Draft pesan Micro-Dispatch lengkap dalam Bahasa Indonesia"
}

Jangan menambahkan Markdown atau teks di luar JSON.
`;

    // =========================================
    // GEMINI GOOGLE SEARCH GROUNDING
    // =========================================

    console.log("[RawaGuard] Memulai analisis Gemini...");

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          temperature: 0.2,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          tools: [
            {
              googleSearch: {},
            },
          ],
        },
      });

      const raw = response.text?.trim();

      console.log(
        `[RawaGuard] Gemini selesai dalam ${
          Date.now() - startedAt
        } ms`
      );

      if (!raw) {
        return createFallbackResponse(
          params,
          startedAt,
          "Gemini mengembalikan respons kosong."
        );
      }

      // =========================================
      // PARSE GEMINI RESPONSE
      // =========================================

      const analysis = parseJsonResponse(raw);

      if (!analysis) {
        console.error(
          "[RawaGuard] Format JSON Gemini tidak valid:",
          raw
        );

        return createFallbackResponse(
          params,
          startedAt,
          "Format respons Gemini tidak valid."
        );
      }

      // Kategori tetap mengikuti formula sistem.
      analysis.risk = risk;

      // =========================================
      // EXTRACT GOOGLE SEARCH SOURCES
      // =========================================

      const groundingMetadata =
        response.candidates?.[0]?.groundingMetadata;

      const groundingChunks =
        groundingMetadata?.groundingChunks ?? [];

      const dispatchSources: DispatchSource[] = [];

      for (const chunk of groundingChunks) {
        const webSource = chunk.web;

        if (!webSource?.uri) continue;

        const alreadyExists = dispatchSources.some(
          (source) => source.uri === webSource.uri
        );

        if (!alreadyExists) {
          dispatchSources.push({
            title: webSource.title || "Sumber informasi",
            uri: webSource.uri,
          });
        }
      }

      const searchQueries = cleanStringArray(
        groundingMetadata?.webSearchQueries
      );

      // =========================================
      // GEMINI RESPONSE
      // =========================================

      console.log(
        `[RawaGuard] Sumber pencarian ditemukan: ${dispatchSources.length}`
      );

      return NextResponse.json({
        success: true,

        model: MODEL_NAME,

        fallback: false,

        analysis,

        dispatchSources,

        searchQueries,

        searchGrounded: dispatchSources.length > 0,

        parameters: {
          rainfall,
          waterLevel,
          pumpOn,
          hour,
        },

        durationMs: Date.now() - startedAt,
      });
    } catch (error) {
      console.error("[RawaGuard] Gemini API error:", error);

      const apiError = error as {
        status?: number;
        message?: string;
      };

      // =========================================
      // GEMINI ERROR FALLBACK
      // =========================================

      if (apiError.status === 429) {
        return createFallbackResponse(
          params,
          startedAt,
          "Kuota Gemini API mencapai batas penggunaan (429)."
        );
      }

      if (apiError.status === 503) {
        return createFallbackResponse(
          params,
          startedAt,
          "Layanan Gemini sedang tidak tersedia (503)."
        );
      }

      return createFallbackResponse(
        params,
        startedAt,
        "Gemini gagal memproses permintaan. Analisis lokal digunakan sebagai cadangan."
      );
    }
  } catch (error) {
    console.error("[RawaGuard] Request API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Terjadi kesalahan saat memproses parameter simulasi.",
      },
      { status: 500 }
    );
  }
}

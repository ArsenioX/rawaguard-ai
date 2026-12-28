// Analisis deterministik berbasis rumus lokal. Aman dipakai di server maupun klien.
// Impor relatif agar modul ini dapat diuji langsung dengan node:test.
import {
  hitungNeracaAir,
  type ParameterSkenario,
} from "./waterBalance.ts";

export type AnalysisResult = {
  summary: string;
  risk: string;
  riskExplanation: string;
  factors: string[];
  insight: string;
  recommendations: string[];
  dispatchMessage: string;
};

export function generateLocalAnalysis(scenario: ParameterSkenario): AnalysisResult {
  const { intensitas, durasi, jumlahPompa, kapasitasPompa } = scenario;
  const { mukaAir, kategori } = hitungNeracaAir(scenario);
  const label = kategori.toLowerCase();

  const insight =
    kategori === "SANGAT TINGGI" || kategori === "TINGGI"
      ? "Tinjau kembali jumlah pompa dan informasi kesiapsiagaan. Jangan jadikan hasil simulasi sebagai dasar tunggal keputusan lapangan."
      : kategori === "SEDANG"
        ? "Pantau perubahan skenario dan pastikan informasi kesiapsiagaan tersedia. Verifikasi kondisi aktual melalui petugas."
        : "Skenario berada pada kategori rendah. Pemantauan informasi resmi tetap diperlukan.";

  return {
    risk: kategori,
    summary: `Skenario Simulasi menunjukkan risiko ${label} dengan muka air ${mukaAir} cm.`,
    riskExplanation: `Kategori ${label} ditentukan dari muka air simulasi ${mukaAir} cm menurut aturan prototipe.`,
    factors: [
      `Hujan ${intensitas} mm/jam selama ${durasi} jam.`,
      `${jumlahPompa} pompa aktif, masing-masing ${kapasitasPompa} liter/detik.`,
    ],
    insight,
    recommendations: [
      jumlahPompa === 0
        ? "Pastikan petugas berwenang memeriksa kesiapan pompa."
        : "Konfirmasi kesiapan pompa kepada petugas berwenang.",
      "Pastikan jalur komunikasi pengurus RT dan petugas dapat digunakan.",
      "Pantau informasi resmi BPBD DKI Jakarta dan BMKG.",
    ],
    dispatchMessage: [
      "[SIMULASI PROTOTIPE RAWAGUARD AI]",
      [
        `Kategori risiko: ${kategori}`,
        `Perkiraan muka air (asumsi model): ${mukaAir} cm`,
        `Hujan: ${intensitas} mm/jam selama ${durasi} jam`,
        `Pompa aktif: ${jumlahPompa} unit x ${kapasitasPompa} liter/detik`,
      ].join("\n"),
      "Ini hasil simulasi, bukan peringatan banjir resmi dan bukan pengukuran lapangan.",
      "Mohon tetap memantau informasi resmi BPBD DKI Jakarta dan BMKG serta mengikuti arahan petugas.",
    ].join("\n\n"),
  };
}

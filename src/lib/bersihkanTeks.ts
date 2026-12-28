// Membersihkan aksara non-Latin dari keluaran model bahasa.
import type { AnalysisResult } from "./analysis.ts";

// Aksara selain Latin. "Common" dan "Inherited" memuat angka, tanda baca, simbol.
const NON_LATIN = /(?![\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}])./gu;
// Tanda baca Tiongkok/Jepang berstatus "Common", jadi ditangani terpisah.
const TANDA_LEBAR = /[\uFF01-\uFF5E]/g;
const TANDA_CJK = /[\u3000-\u303F\uFE30-\uFE4F\uFF5F-\uFF65]/g;

export function bersihkanTeks(teks: string): string {
  const bersih = teks
    .replace(/注意/g, " diperhatikan ")
    .replace(TANDA_LEBAR, (c) => `${c.normalize("NFKC")} `)
    .replace(/。/g, ". ")
    .replace(/、/g, ", ")
    .replace(TANDA_CJK, " ")
    .replace(NON_LATIN, "");

  // Teks yang sudah bersih dibiarkan persis seperti aslinya.
  if (bersih === teks) return teks;

  return bersih
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ (?=[.,:;!?)])/g, "")
    .replace(/^ | $/gm, "");
}

const adaHuruf = (teks: string) => /\p{Script=Latin}/u.test(teks);

/** Mengembalikan null bila ada bidang yang kosong setelah dibersihkan. */
export function bersihkanAnalisis(
  analisis: AnalysisResult
): AnalysisResult | null {
  const daftar = (butir: string[]) => butir.map(bersihkanTeks).filter(adaHuruf);

  const hasil: AnalysisResult = {
    risk: bersihkanTeks(analisis.risk),
    summary: bersihkanTeks(analisis.summary),
    riskExplanation: bersihkanTeks(analisis.riskExplanation),
    insight: bersihkanTeks(analisis.insight),
    factors: daftar(analisis.factors),
    recommendations: daftar(analisis.recommendations),
    dispatchMessage: bersihkanTeks(analisis.dispatchMessage),
  };

  const lengkap =
    [hasil.summary, hasil.riskExplanation, hasil.insight].every(adaHuruf) &&
    // Label simulasi tidak dihitung sebagai isi pesan.
    adaHuruf(hasil.dispatchMessage.replace(/^\[SIMULASI[^\]]*\]/, "")) &&
    hasil.factors.length > 0 &&
    hasil.recommendations.length > 0;

  return lengkap ? hasil : null;
}

/*
 * Model neraca air ILUSTRATIF RT 12 & RT 16 RW 04, Rawa Buaya.
 * Belum dikalibrasi. Modul ini sengaja tanpa dependensi agar mudah diuji.
 *
 *   volume tampungan = hujan masuk - kapasitas pompa - kapasitas saluran  (>= 0)
 *   muka air         = muka air awal + volume tampungan / luas tampungan
 */

/** Kondisi lapangan. Siap disambung ke API Dinas SDA / sensor lapangan. */
export type KondisiAwal = {
  mukaAirAwal: number; // cm
  kapasitasSaluran: number; // liter/detik
};

/** Parameter yang diubah operator lewat Panel Skenario. */
export type ParameterSkenario = {
  intensitas: number; // mm/jam
  durasi: number; // jam
  jumlahPompa: number; // unit aktif
  kapasitasPompa: number; // liter/detik per unit
};

export type KategoriRisiko = "RENDAH" | "SEDANG" | "TINGGI" | "SANGAT TINGGI";

// ---------------- ASUMSI: ganti di sini saat data resmi masuk ----------------

export const KONDISI_AWAL: KondisiAwal = {
  mukaAirAwal: 50,
  kapasitasSaluran: 100,
};

export const ASUMSI_MODEL = {
  luasTangkapan: 100_000, // m²
  koefisienLimpasan: 0.8,
  luasTampungan: 3_000, // m²
  batasMukaAir: 250, // cm
};

/** Batas bawah tiap kategori (cm). */
export const AMBANG_RISIKO = { sedang: 100, tinggi: 150, sangatTinggi: 200 };

export const DAFTAR_ASUMSI: {
  label: string;
  nilai: number;
  satuan: string;
  penjelasan: string;
}[] = [
  {
    label: "Luas tangkapan RW 04",
    nilai: ASUMSI_MODEL.luasTangkapan,
    satuan: "m²",
    penjelasan: "Daerah yang air hujannya mengalir ke wilayah RT 12 dan RT 16.",
  },
  {
    label: "Koefisien limpasan",
    nilai: ASUMSI_MODEL.koefisienLimpasan,
    satuan: "(rasio)",
    penjelasan: "Bagian air hujan yang tidak meresap (permukiman padat).",
  },
  {
    label: "Luas area tampungan",
    nilai: ASUMSI_MODEL.luasTampungan,
    satuan: "m²",
    penjelasan: "Area tempat sisa air menggenang; dipakai mengubah volume menjadi tinggi.",
  },
  {
    label: "Muka air awal",
    nilai: KONDISI_AWAL.mukaAirAwal,
    satuan: "cm",
    penjelasan: "Tinggi muka air sebelum hujan. Kelak dari sensor lapangan.",
  },
  {
    label: "Kapasitas saluran drainase",
    nilai: KONDISI_AWAL.kapasitasSaluran,
    satuan: "liter/detik",
    penjelasan: "Debit yang dibuang saluran secara gravitasi.",
  },
  {
    label: "Batas tampilan muka air",
    nilai: ASUMSI_MODEL.batasMukaAir,
    satuan: "cm",
    penjelasan: "Hasil di atas batas ini ditampilkan sebagai batas ini.",
  },
  {
    label: "Ambang risiko sedang",
    nilai: AMBANG_RISIKO.sedang,
    satuan: "cm",
    penjelasan: "Muka air mulai dikategorikan SEDANG.",
  },
  {
    label: "Ambang risiko tinggi",
    nilai: AMBANG_RISIKO.tinggi,
    satuan: "cm",
    penjelasan: "Muka air mulai dikategorikan TINGGI.",
  },
  {
    label: "Ambang risiko sangat tinggi",
    nilai: AMBANG_RISIKO.sangatTinggi,
    satuan: "cm",
    penjelasan: "Muka air mulai dikategorikan SANGAT TINGGI.",
  },
];

// ---------------- Parameter skenario ----------------

export const SKENARIO_BAWAAN: ParameterSkenario = {
  intensitas: 35,
  durasi: 3,
  jumlahPompa: 2,
  kapasitasPompa: 250,
};

export const LIMITS: Record<
  keyof ParameterSkenario,
  { min: number; max: number; step: number }
> = {
  intensitas: { min: 0, max: 100, step: 5 },
  durasi: { min: 1, max: 8, step: 1 },
  jumlahPompa: { min: 0, max: 6, step: 1 },
  kapasitasPompa: { min: 50, max: 500, step: 50 },
};

// ---------------- Perhitungan ----------------

export function tentukanKategori(mukaAir: number): KategoriRisiko {
  if (mukaAir >= AMBANG_RISIKO.sangatTinggi) return "SANGAT TINGGI";
  if (mukaAir >= AMBANG_RISIKO.tinggi) return "TINGGI";
  if (mukaAir >= AMBANG_RISIKO.sedang) return "SEDANG";
  return "RENDAH";
}

const volume = (literPerDetik: number, jam: number) =>
  (literPerDetik * 3600 * jam) / 1000; // m³

export function hitungNeracaAir(
  skenario: ParameterSkenario,
  kondisi: KondisiAwal = KONDISI_AWAL
) {
  const { intensitas, durasi, jumlahPompa, kapasitasPompa } = skenario;
  const { luasTangkapan, koefisienLimpasan, luasTampungan, batasMukaAir } =
    ASUMSI_MODEL;

  // Empat komponen neraca air (m³).
  const hujanMasuk =
    ((intensitas * durasi) / 1000) * luasTangkapan * koefisienLimpasan;
  const volumePompa = volume(jumlahPompa * kapasitasPompa, durasi);
  const volumeSaluran = volume(kondisi.kapasitasSaluran, durasi);
  const volumeTampungan = Math.max(0, hujanMasuk - volumePompa - volumeSaluran);

  const tanpaBatas = Math.round(
    kondisi.mukaAirAwal + (volumeTampungan / luasTampungan) * 100
  );
  const mukaAir = Math.min(batasMukaAir, tanpaBatas);

  return {
    hujanMasuk: Math.round(hujanMasuk),
    volumePompa: Math.round(volumePompa),
    volumeSaluran: Math.round(volumeSaluran),
    volumeTampungan: Math.round(volumeTampungan),
    mukaAir,
    mencapaiBatas: tanpaBatas >= batasMukaAir,
    kategori: tentukanKategori(mukaAir),
  };
}

// ---------------- Istilah ----------------

const PADANAN: Record<string, KategoriRisiko> = {
  veryhigh: "SANGAT TINGGI",
  high: "TINGGI",
  moderate: "SEDANG",
  medium: "SEDANG",
  low: "RENDAH",
};

/** Mengganti kategori berbahasa Inggris (keluaran model atau catatan lama). */
export function indonesiakanKategori(teks: string) {
  return teks.replace(
    /\b(very[\s_-]?high|high|moderate|medium|low)\b/gi,
    (kata) => PADANAN[kata.toLowerCase().replace(/[\s_-]/g, "")]
  );
}

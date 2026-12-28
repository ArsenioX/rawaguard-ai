import assert from "node:assert/strict";
import { test } from "node:test";

import { bersihkanAnalisis, bersihkanTeks } from "./bersihkanTeks.ts";

test("注意 diganti menjadi diperhatikan", () => {
  assert.equal(bersihkanTeks("Harap注意genangan."), "Harap diperhatikan genangan.");
  assert.equal(bersihkanTeks("注意：air naik。"), "diperhatikan: air naik.");
});

test("aksara non-Latin dibuang tanpa merusak baris", () => {
  assert.equal(
    bersihkanTeks("Muka air 水位 114 cm（估计）。\n\nPantau БПБД BPBD, ya 안녕."),
    "Muka air 114 cm.\n\nPantau BPBD, ya."
  );
});

test("teks Latin, angka, dan simbol tidak diubah", () => {
  const teks = "[SIMULASI]\n\n- Luas 3.000 m²  (≥150 cm) – 2 × 250 L/dtk… “siaga” é";
  assert.equal(bersihkanTeks(teks), teks);
});

const analisis = {
  risk: "SEDANG",
  summary: "Genangan sedang.",
  riskExplanation: "Pompa belum cukup.",
  insight: "Tambah pompa.",
  factors: ["Hujan", "排水"],
  recommendations: ["注意 pompa"],
  dispatchMessage: "[SIMULASI - bukan peringatan resmi]\n\nMohon siaga.",
};

test("semua bidang analisis dibersihkan dan butir kosong dibuang", () => {
  const hasil = bersihkanAnalisis(analisis);

  assert.deepEqual(hasil?.factors, ["Hujan"]);
  assert.deepEqual(hasil?.recommendations, ["diperhatikan pompa"]);
});

test("hasil ditolak bila isinya habis setelah dibersihkan", () => {
  assert.equal(bersihkanAnalisis({ ...analisis, summary: "水位上升。" }), null);
  assert.equal(
    bersihkanAnalisis({
      ...analisis,
      dispatchMessage: "[SIMULASI - bukan peringatan resmi]\n\n请居民撤离。",
    }),
    null
  );
});

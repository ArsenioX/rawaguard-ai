import assert from "node:assert/strict";
import { test } from "node:test";

import { generateLocalAnalysis } from "./analysis.ts";

test("draf cadangan memakai kategori Bahasa Indonesia di semua tingkat", () => {
  for (const intensitas of [0, 35, 45, 100]) {
    const hasil = generateLocalAnalysis({
      intensitas,
      durasi: 3,
      jumlahPompa: 2,
      kapasitasPompa: 250,
    });
    const teks = JSON.stringify(hasil);

    assert.doesNotMatch(teks, /\b(LOW|MODERATE|HIGH)\b/i);
    assert.match(hasil.dispatchMessage, /Kategori risiko: (RENDAH|SEDANG|TINGGI|SANGAT TINGGI)/);
  }
});

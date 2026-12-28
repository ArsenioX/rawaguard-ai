import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  DAFTAR_ASUMSI,
  hitungNeracaAir,
  indonesiakanKategori,
  LIMITS,
  SKENARIO_BAWAAN,
  tentukanKategori,
  type ParameterSkenario,
} from "./waterBalance.ts";

const skenario = (
  intensitas: number,
  durasi: number,
  jumlahPompa: number
): ParameterSkenario => ({ intensitas, durasi, jumlahPompa, kapasitasPompa: 250 });

describe("neraca air", () => {
  test("hujan ringan: pompa dan saluran menampung semua air", () => {
    const hasil = hitungNeracaAir(skenario(10, 1, 2));

    assert.equal(hasil.hujanMasuk, 800);
    assert.equal(hasil.volumePompa, 1800);
    assert.equal(hasil.volumeSaluran, 360);
    assert.equal(hasil.volumeTampungan, 0);
    assert.equal(hasil.mukaAir, 50);
    assert.equal(hasil.kategori, "RENDAH");
  });

  test("hujan sedang: sisa air menaikkan muka air ke kategori sedang", () => {
    const hasil = hitungNeracaAir(skenario(35, 3, 2));

    assert.equal(hasil.hujanMasuk, 8400);
    assert.equal(hasil.volumeTampungan, 1920);
    assert.equal(hasil.mukaAir, 114);
    assert.equal(hasil.kategori, "SEDANG");
  });

  test("hujan ekstrem: muka air mentok di batas tampilan", () => {
    const hasil = hitungNeracaAir(skenario(80, 4, 1));

    assert.equal(hasil.volumeTampungan, 20560);
    assert.equal(hasil.mukaAir, 250);
    assert.equal(hasil.mencapaiBatas, true);
    assert.equal(hasil.kategori, "SANGAT TINGGI");
  });

  test("kondisi awal dapat diganti data lapangan", () => {
    const hasil = hitungNeracaAir(skenario(35, 3, 2), {
      mukaAirAwal: 80,
      kapasitasSaluran: 0,
    });

    assert.equal(hasil.volumeSaluran, 0);
    assert.equal(hasil.mukaAir, 180);
    assert.equal(hasil.kategori, "TINGGI");
  });
});

describe("dampak pompa", () => {
  test("+1 pompa menurunkan muka air akhir", () => {
    const sebelum = hitungNeracaAir(skenario(35, 3, 1)).mukaAir;
    const sesudah = hitungNeracaAir(skenario(35, 3, 2)).mukaAir;

    assert.ok(sesudah < sebelum, `${sesudah} harus < ${sebelum}`);
  });

  test("+1 pompa tidak pernah menaikkan muka air", () => {
    for (let i = LIMITS.intensitas.min; i <= LIMITS.intensitas.max; i += 5) {
      for (let d = 1; d <= LIMITS.durasi.max; d++) {
        for (let n = 0; n < LIMITS.jumlahPompa.max; n++) {
          assert.ok(
            hitungNeracaAir(skenario(i, d, n + 1)).mukaAir <=
              hitungNeracaAir(skenario(i, d, n)).mukaAir
          );
        }
      }
    }
  });
});

describe("kategori risiko", () => {
  test("ambang batas", () => {
    assert.deepEqual(
      [99, 100, 149, 150, 199, 200].map(tentukanKategori),
      ["RENDAH", "SEDANG", "SEDANG", "TINGGI", "TINGGI", "SANGAT TINGGI"]
    );
  });

  test("istilah Inggris diganti Bahasa Indonesia", () => {
    assert.equal(
      indonesiakanKategori("kategori indikatif HIGH, bukan Very High"),
      "kategori indikatif TINGGI, bukan SANGAT TINGGI"
    );
    assert.equal(
      indonesiakanKategori("LOW / MODERATE / VERY_HIGH"),
      "RENDAH / SEDANG / SANGAT TINGGI"
    );
    assert.equal(indonesiakanKategori("Highway Slow"), "Highway Slow");
  });
});

test("setiap asumsi punya nilai dan penjelasan", () => {
  assert.ok(DAFTAR_ASUMSI.length >= 5);
  for (const asumsi of DAFTAR_ASUMSI) {
    assert.ok(asumsi.label && asumsi.penjelasan && asumsi.satuan);
    assert.ok(Number.isFinite(asumsi.nilai));
  }
  assert.equal(SKENARIO_BAWAAN.jumlahPompa, 2);
});

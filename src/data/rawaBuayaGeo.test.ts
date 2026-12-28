import assert from "node:assert/strict";
import { test } from "node:test";

import { rawaBuayaGeo } from "./rawaBuayaGeo.ts";

test("data peta berlabel ilustratif dan memuat lapisan yang dibutuhkan", () => {
  assert.equal(rawaBuayaGeo.metadata.status, "ILUSTRATIF");

  const jenis = rawaBuayaGeo.features.map((f) => f.properties.jenis);
  assert.equal(jenis.filter((j) => j === "genangan").length, 3);
  assert.equal(jenis.filter((j) => j === "aliran").length, 3);
  for (const wajib of ["prioritas", "pompa", "titik-muka-air", "referensi"]) {
    assert.ok(jenis.includes(wajib as never), wajib);
  }
});

test("urutan koordinat [bujur, lintang] dan poligon tertutup", () => {
  for (const feature of rawaBuayaGeo.features) {
    const { geometry } = feature;
    const titik =
      geometry.type === "Point"
        ? [geometry.coordinates]
        : geometry.type === "LineString"
          ? geometry.coordinates
          : geometry.coordinates[0];

    for (const [bujur, lintang] of titik) {
      assert.ok(bujur > 106.7 && bujur < 106.8, `bujur ${bujur}`);
      assert.ok(lintang > -6.2 && lintang < -6.1, `lintang ${lintang}`);
    }

    if (geometry.type === "Polygon") {
      assert.deepEqual(titik.at(0), titik.at(-1));
    }
  }
});

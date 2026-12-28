# RawaGuard AI

Prototipe **Skenario Simulasi** genangan untuk RT 12 & RT 16 RW 04, Kelurahan
Rawa Buaya, Jakarta Barat. Dikembangkan oleh **Tim NusaHydro AI**.

> **Asumsi Model — Sensor Lapangan Belum Terhubung.** Angka di aplikasi ini
> bukan pengukuran, bukan ramalan banjir, dan bukan peringatan resmi.

| Halaman | Pertanyaan yang dijawab |
|---|---|
| **Simulasi Harian** (`/`) | Bagaimana kondisi genangan dan langkah Micro-Dispatch saat ini? |
| **Atur Skenario** (`/atur-skenario`) | Apa dampak curah hujan dan kapasitas pompa terhadap tinggi muka air? |

Fitur: peta 2D (bawaan) dengan tampilan 3D skematik, draf Pesan Mikro yang wajib
ditinjau dan disetujui operator, serta cetak halaman. Riwayat pesan disimpan di
peramban (localStorage), belum di server.

## Menjalankan di lokal

Butuh Node.js 22.18 atau lebih baru (test dijalankan langsung dari TypeScript).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit test
npm run lint
npm run build && npm start
```

## Mengisi `.env.local`

Salin `.env.example` menjadi `.env.local`, isi, lalu jalankan ulang server.

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `LLM_BASE_URL` | `https://llm.iforteai.app/v1` | Endpoint yang kompatibel dengan OpenAI |
| `LLM_API_KEY` | kosong | API key iForte.AI. Bila kosong, dipakai rumus lokal |
| `LLM_MODEL` | `qwen4-35b-a3b` | Nama model |

- `.env.local` sudah diabaikan git. Jangan memakai awalan `NEXT_PUBLIC_`.
- Bila layanan model gagal (tanpa key, 401/403/404/429/503, atau jawaban tidak
  valid), aplikasi tetap berjalan dengan teks dari rumus lokal.
- API dibatasi 10 permintaan per menit per IP. Hitungannya per proses server,
  dan IP dibaca dari header reverse proxy.

## Model neraca air

Kode: [`src/lib/waterBalance.ts`](src/lib/waterBalance.ts)

```
hujan masuk (m³)      = intensitas × durasi ÷ 1000 × luas tangkapan × koefisien limpasan
pompa aktif (m³)      = jumlah pompa × kapasitas (L/dtk) × 3600 × durasi ÷ 1000
saluran drainase (m³) = kapasitas saluran (L/dtk) × 3600 × durasi ÷ 1000
volume tampungan (m³) = max(0, hujan masuk − pompa − saluran)
muka air (cm)         = muka air awal + volume tampungan ÷ luas tampungan × 100
```

Input dibagi dua:

- **`KondisiAwal`** (muka air awal, kapasitas saluran): siap disambung ke API
  Dinas SDA atau sensor lapangan lewat argumen kedua `hitungNeracaAir`.
- **`ParameterSkenario`** (intensitas mm/jam, durasi jam, jumlah pompa unit,
  kapasitas per pompa liter/detik): diubah operator.

### Parameter yang masih berstatus asumsi

| Parameter | Nilai |
|---|---|
| Luas tangkapan RW 04 | 100.000 m² |
| Koefisien limpasan | 0,8 |
| Luas area tampungan | 3.000 m² |
| Muka air awal | 50 cm |
| Kapasitas saluran drainase | 100 liter/detik |
| Batas tampilan muka air | 250 cm |
| Ambang SEDANG / TINGGI / SANGAT TINGGI | 100 / 150 / 200 cm |

Daftar yang sama tampil di aplikasi pada bagian "Asumsi perhitungan".

### Keterbatasan

- Aliran dianggap tetap; tidak ada pasang laut, luapan sungai, infiltrasi
  berubah, atau topografi.
- Hasil di atas 250 cm dipotong, sehingga tambahan pompa pada skenario ekstrem
  bisa tidak mengubah angka.

## Data peta

[`src/data/rawaBuayaGeo.ts`](src/data/rawaBuayaGeo.ts) berisi GeoJSON **ilustratif**
(poligon genangan, area prioritas, arah aliran, titik pompa) sambil menunggu data
spasial resmi Bappeda DKI.

## Status data

Data berikut sedang diajukan dan **belum diterima**.

| Data | Instansi | Dipakai untuk |
|---|---|---|
| Luas tangkapan dan koefisien limpasan | Dinas SDA | Hujan masuk |
| Jumlah dan kapasitas pompa | Dinas SDA | Skenario pompa |
| Kapasitas saluran drainase | Dinas SDA | `KondisiAwal` |
| Muka air / sensor lapangan | Dinas SDA | `KondisiAwal` |
| Batas RT/RW, topografi, dan area genangan | Bappeda DKI | Peta dan luas tampungan |

Setelah data masuk: ganti konstanta di `waterBalance.ts` dan `features` di
`rawaBuayaGeo.ts`, perbarui angka pada test, lalu kalibrasi dengan kejadian nyata.

## Struktur

```
src/
  app/            halaman dan API (api/ai-prediction)
  components/     panel, peta 2D/3D, header
  context/        state Skenario Simulasi
  data/           data spasial
  lib/            neraca air, teks cadangan, klien LLM, rate limit
```

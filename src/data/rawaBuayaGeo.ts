/*
 * DATA SPASIAL ILUSTRATIF, bukan hasil survei. Menunggu data spasial resmi
 * Bappeda DKI Jakarta. Saat data masuk, ganti `features` (GeoJSON, urutan
 * koordinat [bujur, lintang]) dan ubah `metadata.status`.
 */
export type Jenis =
  | "genangan"
  | "prioritas"
  | "aliran"
  | "pompa"
  | "titik-muka-air"
  | "referensi";

type Posisi = number[];
type Fitur = {
  type: "Feature";
  properties: {
    jenis: Jenis;
    nama: string;
    kelas?: string;
    ambangMukaAir?: number;
  };
  geometry:
    | { type: "Point"; coordinates: Posisi }
    | { type: "LineString"; coordinates: Posisi[] }
    | { type: "Polygon"; coordinates: Posisi[][] };
};

export const rawaBuayaGeo: {
  type: "FeatureCollection";
  metadata: { status: string; keterangan: string; sumberDiharapkan: string };
  features: Fitur[];
} = {
  type: "FeatureCollection",
  metadata: {
    status: "ILUSTRATIF",
    keterangan: "Koordinat contoh untuk prototipe, bukan batas resmi.",
    sumberDiharapkan: "Data spasial Bappeda DKI Jakarta",
  },
  features: [
    {
      type: "Feature",
      properties: { jenis: "genangan", nama: "Genangan awal", kelas: "zone-1", ambangMukaAir: 100 },
      geometry: { type: "Polygon", coordinates: [[[106.73475,-6.17035],[106.73515,-6.1701],[106.73565,-6.17025],[106.73605,-6.17065],[106.7361,-6.17115],[106.7356,-6.17135],[106.735,-6.17105],[106.73475,-6.17035]]] },
    },
    {
      type: "Feature",
      properties: { jenis: "genangan", nama: "Genangan menengah", kelas: "zone-2", ambangMukaAir: 150 },
      geometry: { type: "Polygon", coordinates: [[[106.73415,-6.16975],[106.73475,-6.1695],[106.73545,-6.1698],[106.7361,-6.17015],[106.73655,-6.17075],[106.73635,-6.1714],[106.73575,-6.17175],[106.73515,-6.17135],[106.73455,-6.17075],[106.73415,-6.16975]]] },
    },
    {
      type: "Feature",
      properties: { jenis: "genangan", nama: "Genangan tinggi", kelas: "zone-3", ambangMukaAir: 200 },
      geometry: { type: "Polygon", coordinates: [[[106.73385,-6.16925],[106.73445,-6.16895],[106.73515,-6.1692],[106.73585,-6.16965],[106.73655,-6.17025],[106.7369,-6.17105],[106.73655,-6.17175],[106.73585,-6.17205],[106.73515,-6.1717],[106.73455,-6.1711],[106.73405,-6.17025],[106.73385,-6.16925]]] },
    },
    {
      type: "Feature",
      properties: { jenis: "prioritas", nama: "Area prioritas RT 12 & RT 16 RW 04" },
      geometry: { type: "Polygon", coordinates: [[[106.73465,-6.17015],[106.73555,-6.16995],[106.73635,-6.17055],[106.7364,-6.17145],[106.7357,-6.1719],[106.7348,-6.17155],[106.73435,-6.17085],[106.73465,-6.17015]]] },
    },
    {
      type: "Feature",
      properties: { jenis: "aliran", nama: "Arah aliran 1" },
      geometry: { type: "LineString", coordinates: [[106.733,-6.16825],[106.73365,-6.16875],[106.73415,-6.1693],[106.73475,-6.16985],[106.73535,-6.17045],[106.73575,-6.17095]] },
    },
    {
      type: "Feature",
      properties: { jenis: "aliran", nama: "Arah aliran 2" },
      geometry: { type: "LineString", coordinates: [[106.7361,-6.16865],[106.73575,-6.16905],[106.73535,-6.1695],[106.73505,-6.17005],[106.73475,-6.17065]] },
    },
    {
      type: "Feature",
      properties: { jenis: "aliran", nama: "Arah aliran 3" },
      geometry: { type: "LineString", coordinates: [[106.7329,-6.16935],[106.73345,-6.16975],[106.73395,-6.17015],[106.73445,-6.17065],[106.7349,-6.17115]] },
    },
    {
      type: "Feature",
      properties: { jenis: "pompa", nama: "Rumah pompa" },
      geometry: { type: "Point", coordinates: [106.7351,-6.1687] },
    },
    {
      type: "Feature",
      properties: { jenis: "titik-muka-air", nama: "Titik muka air" },
      geometry: { type: "Point", coordinates: [106.7332,-6.1705] },
    },
    {
      type: "Feature",
      properties: { jenis: "referensi", nama: "Titik referensi Rawa Buaya" },
      geometry: { type: "Point", coordinates: [106.73422,-6.16958] },
    },
  ],
};

// ---------- Bentuk siap pakai untuk Leaflet ([lintang, bujur]) ----------
export type LatLng = [number, number];

const latLng = ([bujur, lintang]: Posisi): LatLng => [lintang, bujur];
const cari = (jenis: Jenis) =>
  rawaBuayaGeo.features.filter((f) => f.properties.jenis === jenis);
const titik = (jenis: Jenis) => {
  const g = cari(jenis)[0].geometry;
  return latLng(g.type === "Point" ? g.coordinates : [0, 0]);
};
const poligon = (f: Fitur) =>
  f.geometry.type === "Polygon" ? f.geometry.coordinates[0].map(latLng) : [];

export const CENTER = titik("referensi");
export const PUMP_POSITION = titik("pompa");
export const GAUGE_POSITION = titik("titik-muka-air");
export const PRIORITY_BOUNDARY = poligon(cari("prioritas")[0]);
export const FLOW_ROUTES = cari("aliran").map((f) =>
  f.geometry.type === "LineString" ? f.geometry.coordinates.map(latLng) : []
);
export const FLOOD_ZONES = cari("genangan").map((f) => ({
  name: `${f.properties.nama} (≥${f.properties.ambangMukaAir} cm)`,
  minWaterLevel: f.properties.ambangMukaAir ?? 0,
  className: f.properties.kelas ?? "zone-1",
  positions: poligon(f),
}));

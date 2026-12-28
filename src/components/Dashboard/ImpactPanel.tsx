"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useSimulation } from "@/context/SimulationContext";
import { riskTone } from "@/lib/labels";
import {
  AMBANG_RISIKO,
  ASUMSI_MODEL,
  DAFTAR_ASUMSI,
  hitungNeracaAir,
  tentukanKategori,
} from "@/lib/waterBalance";

import WaterGauge from "./WaterGauge";

export default function ImpactPanel() {
  const { scenario, waterLevel, risk } = useSimulation();

  const levelAt = (durasi: number, jumlahPompa: number) =>
    hitungNeracaAir({ ...scenario, durasi, jumlahPompa }).mukaAir;
  const data = Array.from({ length: scenario.durasi + 1 }, (_, hour) => ({
    hour,
    withPumps: levelAt(hour, scenario.jumlahPompa),
    noPumps: levelAt(hour, 0),
  }));
  const without = data[data.length - 1].noPumps;
  const { mencapaiBatas } = hitungNeracaAir(scenario);

  return (
    <section className="panel p-5" aria-labelledby="judul-dampak">
      <h2 id="judul-dampak" className="text-lg font-bold">
        Dampak pada tinggi muka air
      </h2>

      <div className="mt-4 flex flex-wrap items-center gap-6" aria-live="polite">
        <WaterGauge level={waterLevel} />
        <div>
          <p className="text-sm text-ink-muted">
            Setelah {scenario.durasi} jam hujan
          </p>
          <p className="text-6xl font-bold tabular-nums leading-none">
            {waterLevel}
            <span className="ml-1 text-2xl font-semibold">cm</span>
          </p>
          <p className={`mt-3 inline-block rounded-md px-3 py-1 font-bold ${riskTone(risk)}`}>
            Risiko {risk}
          </p>
        </div>
        <div className="border-l-4 border-line pl-4">
          <p className="text-sm text-ink-muted">Tanpa pompa</p>
          <p className="text-3xl font-bold tabular-nums">{without} cm</p>
          <p className="text-sm">
            Risiko {tentukanKategori(without)}. Selisih{" "}
            <strong>{without - waterLevel} cm</strong> karena pompa.
          </p>
        </div>
      </div>

      {mencapaiBatas && (
        <p className="mt-3 rounded-lg bg-risk-severe-soft px-3 py-2 text-sm text-risk-severe">
          Hasil melampaui batas tampilan {ASUMSI_MODEL.batasMukaAir} cm, sehingga
          menambah satu pompa belum tentu terlihat pada angka ini.
        </p>
      )}

      <div className="mt-6 h-72" role="img" aria-label="Grafik muka air per jam, dengan dan tanpa pompa">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 16, left: 0 }}>
            <CartesianGrid stroke="var(--color-line)" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: "var(--color-ink-muted)", fontSize: 13 }} label={{ value: "Lama hujan (jam)", position: "bottom", fill: "var(--color-ink-muted)", fontSize: 13 }} />
            <YAxis domain={[0, ASUMSI_MODEL.batasMukaAir]} ticks={[0, 50, 100, 150, 200, 250]} unit=" cm" width={64} tick={{ fill: "var(--color-ink-muted)", fontSize: 13 }} />
            <ReferenceLine y={AMBANG_RISIKO.sedang} stroke="var(--color-risk-moderate)" strokeDasharray="4 4" />
            <ReferenceLine y={AMBANG_RISIKO.tinggi} stroke="var(--color-risk-high)" strokeDasharray="4 4" />
            <ReferenceLine y={AMBANG_RISIKO.sangatTinggi} stroke="var(--color-risk-severe)" strokeDasharray="4 4" />
            <Tooltip labelFormatter={(hour) => `Jam ke-${hour}`} formatter={(value) => `${value} cm`} />
            <Legend verticalAlign="top" />
            <Line name="Dengan pompa" dataKey="withPumps" stroke="var(--color-brand)" strokeWidth={4} isAnimationActive={false} />
            <Line name="Tanpa pompa" dataKey="noPumps" stroke="var(--color-risk-severe)" strokeWidth={3} strokeDasharray="8 6" isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-ink-muted">
        Garis putus horizontal: batas risiko sedang ({AMBANG_RISIKO.sedang}),
        tinggi ({AMBANG_RISIKO.tinggi}), dan sangat tinggi (
        {AMBANG_RISIKO.sangatTinggi} cm).
      </p>

      <details className="mt-4 border-t border-line pt-3 text-sm">
        <summary className="min-h-11 content-center font-semibold">
          Asumsi perhitungan
        </summary>
        <p className="text-ink-muted">
          Muka air = muka air awal + (hujan masuk − pompa aktif − saluran
          drainase) ÷ luas tampungan. Semua nilai berikut masih berstatus
          Asumsi.
        </p>
        <dl className="mt-2 divide-y divide-line">
          {DAFTAR_ASUMSI.map((asumsi) => (
            <div key={asumsi.label} className="py-2">
              <dt className="flex flex-wrap justify-between gap-2 font-semibold">
                <span>{asumsi.label}</span>
                <span className="tabular-nums">
                  {asumsi.nilai.toLocaleString("id-ID")} {asumsi.satuan}
                </span>
              </dt>
              <dd className="text-ink-muted">{asumsi.penjelasan}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}


"use client";

import { useMemo } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useSimulation } from "@/context/SimulationContext";
import {
  CloudRain,
  Clock3,
  Waves,
  Zap,
  RotateCcw,
  GitCompareArrows,
  Info,
  Activity,
  Gauge,
} from "lucide-react";

function getRisk(level: number) {
  if (level >= 200) {
    return {
      label: "VERY HIGH",
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/30",
    };
  }

  if (level >= 150) {
    return {
      label: "HIGH",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      border: "border-orange-500/30",
    };
  }

  if (level >= 100) {
    return {
      label: "MODERATE",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
    };
  }

  return {
    label: "LOW",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  };
}

function calculateWaterLevel(rainfall: number, pumpIsOn: boolean) {
  const base = 60 + rainfall * 0.8;
  const pumpEffect = pumpIsOn ? 0 : 25;

  return Math.round(Math.min(250, base + pumpEffect));
}

export default function SimulationPage() {
  const {
    rainfall,
    hour,
    pumpOn,
    waterLevel,
    setRainfall,
    setHour,
    setPumpOn,
  } = useSimulation();

  const baselineLevel = useMemo(
    () => calculateWaterLevel(rainfall, false),
    [rainfall]
  );

  const interventionLevel = useMemo(
    () => calculateWaterLevel(rainfall, true),
    [rainfall]
  );

  const currentRisk = getRisk(waterLevel);
  const baselineRisk = getRisk(baselineLevel);
  const interventionRisk = getRisk(interventionLevel);

  const difference = Math.max(0, baselineLevel - interventionLevel);

  const resetSimulation = () => {
    setRainfall(65);
    setHour(13);
    setPumpOn(false);
  };

  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">

            {/* PAGE HEADER */}
            <section>
              <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                SCENARIO SIMULATION ENGINE
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-white md:text-3xl">
                    Simulation Center
                  </h1>

                  <p className="mt-2 text-sm text-slate-400">
                    Pusat simulasi kondisi lingkungan dan skenario antisipasi banjir.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                  <span className="text-xs font-bold text-amber-400">
                    DEMO SIMULATION
                  </span>
                </div>
              </div>
            </section>

            {/* NOTICE */}
            <section className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

              <div>
                <h3 className="text-sm font-semibold text-amber-300">
                  Simulation Environment
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Seluruh parameter dan hasil pada halaman ini merupakan data
                  simulasi untuk demonstrasi sistem. Nilai bukan hasil
                  pengukuran lapangan, prediksi hidrologis tervalidasi,
                  ataupun peringatan resmi banjir.
                </p>
              </div>
            </section>

            {/* CURRENT METRICS */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Rainfall Scenario
                  </span>
                  <CloudRain className="h-5 w-5 text-cyan-400" />
                </div>

                <div className="mt-4 flex items-end gap-2">
                  <span className="text-3xl font-bold text-cyan-400">
                    {rainfall}
                  </span>
                  <span className="mb-1 text-sm text-slate-500">mm</span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Parameter curah hujan simulasi
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Water Level
                  </span>
                  <Waves className="h-5 w-5 text-blue-400" />
                </div>

                <div className="mt-4 flex items-end gap-2">
                  <span className="text-3xl font-bold text-blue-400">
                    {waterLevel}
                  </span>
                  <span className="mb-1 text-sm text-slate-500">cm</span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Hasil perhitungan simulasi
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Pump Station
                  </span>
                  <Zap className="h-5 w-5 text-emerald-400" />
                </div>

                <div className={`mt-4 text-3xl font-bold ${
                  pumpOn ? "text-emerald-400" : "text-red-400"
                }`}>
                  {pumpOn ? "ON" : "OFF"}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Status intervensi simulasi
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Risk Indicator
                  </span>
                  <Activity className="h-5 w-5 text-amber-400" />
                </div>

                <div className={`mt-4 text-2xl font-bold ${currentRisk.color}`}>
                  {currentRisk.label}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Klasifikasi demo berdasarkan nilai simulasi
                </p>
              </div>
            </section>

            {/* ENVIRONMENTAL SCENARIO */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CloudRain className="h-5 w-5 text-cyan-400" />
                    <h2 className="text-lg font-bold text-white">
                      Environmental Scenario
                    </h2>
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Atur parameter lingkungan untuk menjalankan skenario.
                  </p>
                </div>

                <button
                  onClick={resetSimulation}
                  className="flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
                >
                  <RotateCcw size={14} />
                  Reset Scenario
                </button>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-2">

                {/* RAINFALL CONTROL */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-slate-200">
                      Rainfall Intensity
                    </label>

                    <span className="text-lg font-bold text-cyan-400">
                      {rainfall} mm
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="150"
                    step="5"
                    value={rainfall}
                    onChange={(e) => setRainfall(Number(e.target.value))}
                    className="mt-5 h-2 w-full cursor-pointer accent-cyan-400"
                  />

                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>0 mm</span>
                    <span>75 mm</span>
                    <span>150 mm</span>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-500">
                    Mengatur intensitas hujan ilustratif untuk melihat
                    perubahan hasil perhitungan simulasi.
                  </p>
                </div>

                {/* TIME CONTROL */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                      <Clock3 size={16} className="text-violet-400" />
                      Time of Day
                    </label>

                    <span className="text-lg font-bold text-violet-400">
                      {String(hour).padStart(2, "0")}:00 WIB
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="23"
                    step="1"
                    value={hour}
                    onChange={(e) => setHour(Number(e.target.value))}
                    className="mt-5 h-2 w-full cursor-pointer accent-violet-400"
                  />

                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>00:00</span>
                    <span>06:00</span>
                    <span>12:00</span>
                    <span>18:00</span>
                    <span>23:00</span>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-500">
                    Mengatur waktu skenario untuk sinkronisasi tampilan
                    waktu pada Digital Twin.
                  </p>
                </div>
              </div>
            </section>

            {/* INTERVENTION CONTROL */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5 md:p-6">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  Intervention Control
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Atur status pompa untuk membandingkan skenario intervensi.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <button
                  onClick={() => setPumpOn(true)}
                  className={`rounded-xl border p-5 text-left transition ${
                    pumpOn
                      ? "border-emerald-400 bg-emerald-500/10"
                      : "border-slate-700 bg-[#0b1524] hover:border-emerald-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">
                      Pump ON
                    </span>

                    <Zap className="h-5 w-5 text-emerald-400" />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Mengaktifkan intervensi pompa dalam perhitungan demo.
                  </p>

                  {pumpOn && (
                    <span className="mt-4 inline-block text-xs font-bold text-emerald-400">
                      ACTIVE SCENARIO
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setPumpOn(false)}
                  className={`rounded-xl border p-5 text-left transition ${
                    !pumpOn
                      ? "border-red-400 bg-red-500/10"
                      : "border-slate-700 bg-[#0b1524] hover:border-red-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">
                      Pump OFF
                    </span>

                    <Zap className="h-5 w-5 text-red-400" />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Menonaktifkan intervensi pompa dalam perhitungan demo.
                  </p>

                  {!pumpOn && (
                    <span className="mt-4 inline-block text-xs font-bold text-red-400">
                      ACTIVE SCENARIO
                    </span>
                  )}
                </button>
              </div>
            </section>

            {/* SCENARIO COMPARISON */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5 md:p-6">
              <div className="flex items-center gap-2">
                <GitCompareArrows className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-white">
                  Scenario Comparison
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Perbandingan hasil perhitungan dengan parameter curah hujan
                yang sama.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">

                {/* BASELINE */}
                <div className="rounded-xl border border-slate-700 bg-[#0b1524] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white">
                      Baseline Scenario
                    </h3>

                    <span className="rounded-md bg-red-500/10 px-2 py-1 text-xs font-bold text-red-400">
                      PUMP OFF
                    </span>
                  </div>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="text-4xl font-bold text-white">
                      {baselineLevel}
                    </span>
                    <span className="mb-1 text-sm text-slate-500">cm</span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-red-400 transition-all"
                      style={{ width: `${(baselineLevel / 250) * 100}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Risk classification
                    </span>

                    <span className={`text-xs font-bold ${baselineRisk.color}`}>
                      {baselineRisk.label}
                    </span>
                  </div>
                </div>

                {/* INTERVENTION */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white">
                      Intervention Scenario
                    </h3>

                    <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-bold text-emerald-400">
                      PUMP ON
                    </span>
                  </div>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="text-4xl font-bold text-white">
                      {interventionLevel}
                    </span>
                    <span className="mb-1 text-sm text-slate-500">cm</span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all"
                      style={{ width: `${(interventionLevel / 250) * 100}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Risk classification
                    </span>

                    <span className={`text-xs font-bold ${interventionRisk.color}`}>
                      {interventionRisk.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* COMPARISON RESULT */}
              <div className="mt-5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-5">
                <div className="flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-cyan-400" />
                  <h3 className="font-bold text-white">
                    Simulation Comparison Result
                  </h3>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      Baseline
                    </p>
                    <p className="mt-1 text-2xl font-bold text-red-400">
                      {baselineLevel} cm
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Intervention
                    </p>
                    <p className="mt-1 text-2xl font-bold text-emerald-400">
                      {interventionLevel} cm
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Difference in demo formula
                    </p>
                    <p className="mt-1 text-2xl font-bold text-cyan-400">
                      {difference} cm
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                  Perbedaan di atas hanya hasil formula ilustratif dengan
                  asumsi tetap. Angka tersebut bukan estimasi efektivitas
                  pompa sesungguhnya dan tidak membuktikan penurunan muka air
                  di lapangan.
                </p>
              </div>
            </section>

            {/* SIMULATION SUMMARY */}
            <section className="rounded-xl border border-slate-700 bg-[#111d2d] p-5">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-400" />
                <h2 className="font-bold text-white">
                  Active Scenario Summary
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-500">Rainfall</p>
                  <p className="mt-1 font-semibold text-white">{rainfall} mm</p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Time</p>
                  <p className="mt-1 font-semibold text-white">
                    {String(hour).padStart(2, "0")}:00 WIB
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Pump</p>
                  <p className={`mt-1 font-semibold ${
                    pumpOn ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {pumpOn ? "ON" : "OFF"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Water Level</p>
                  <p className="mt-1 font-semibold text-white">
                    {waterLevel} cm
                  </p>
                </div>
              </div>
            </section>

            <p className="pb-4 text-center text-xs text-slate-600">
              RawaGuard AI · Simulation Center · Prototype Environment
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}


"use client";

import dynamic from "next/dynamic";
import DataSourceStatus from "./DataSourceStatus";
import { useMemo, useState, type ElementType } from "react";

import {
  Activity,
  CloudRain,
  Droplets,
  Moon,
  Sun,
  Zap,
  Radio,
  Waves,
  AlertTriangle,
} from "lucide-react";

const MapCanvas = dynamic(() => import("./MapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#0b1725] text-xs text-slate-400">
      Loading geospatial environment...
    </div>
  ),
});

export default function OperationsMap() {
  const [rainfall, setRainfall] = useState(65);
  const [hour, setHour] = useState(22);
  const [pumpOn, setPumpOn] = useState(true);

  const [lastUpdated, setLastUpdated] = useState(
    "Belum ada perubahan"
  );

  // Memperbarui waktu hanya ketika pengguna mengubah simulasi.
  const updateScenario = (callback: () => void) => {
    callback();
    setLastUpdated(new Date().toLocaleTimeString("id-ID"));
  };

  // Formula ilustratif untuk demonstrasi.
  // Bukan model hidrologi terkalibrasi.
  const simulation = useMemo(() => {
    const base = 60 + rainfall * 0.8;
    const pumpEffect = pumpOn ? 0 : 25;

    const waterLevel = Math.round(
      Math.min(250, base + pumpEffect)
    );

    const risk =
      waterLevel < 100
        ? "LOW"
        : waterLevel < 150
        ? "MODERATE"
        : waterLevel < 200
        ? "HIGH"
        : "VERY HIGH";

    const riskColor =
      waterLevel < 100
        ? "text-emerald-400"
        : waterLevel < 150
        ? "text-yellow-400"
        : waterLevel < 200
        ? "text-orange-400"
        : "text-red-400";

    return { waterLevel, risk, riskColor };
  }, [rainfall, pumpOn]);

  const isNight = hour < 6 || hour >= 18;

  return (
    <div className="space-y-4">
      {/* ENVIRONMENT HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="section-label text-cyan-400">
            GEOSPATIAL INTELLIGENCE
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            Digital Twin Environment
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Integrated hydrological and infrastructure simulation
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-amber-500/20 bg-amber-500/5 px-3 py-2">
          <Activity size={14} className="text-amber-400" />
          <span className="text-[10px] font-bold text-amber-300">
            SIMULATION MODE
          </span>
        </div>
      </div>

      {/* DATA SOURCE STATUS */}
      <DataSourceStatus
        mode="SIMULATION"
        source="Local Demonstration Engine"
        updatedAt={lastUpdated}
      />

      {/* LIVE INDICATORS */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Indicator
          label="Water Level"
          value={simulation.waterLevel}
          unit="cm"
          icon={Droplets}
          color="text-sky-400"
        />

        <Indicator
          label="Rainfall"
          value={rainfall}
          unit="mm"
          icon={CloudRain}
          color="text-cyan-400"
        />

        <Indicator
          label="Pump Station"
          value={pumpOn ? "ON" : "OFF"}
          unit="status"
          icon={Zap}
          color={pumpOn ? "text-emerald-400" : "text-red-400"}
        />

        <Indicator
          label="Flood Indicator"
          value={simulation.risk}
          unit="demo"
          icon={AlertTriangle}
          color={simulation.riskColor}
        />
      </div>

      {/* MAP */}
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">
          <div>
            <div className="flex items-center gap-2">
              <Waves size={17} className="text-cyan-400" />

              <h3 className="text-sm font-semibold text-white">
                Geospatial Operations
              </h3>
            </div>

            <p className="mt-1 text-[10px] text-slate-500">
              Rawa Buaya · Jakarta Barat · Satellite Imagery
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            {isNight ? (
              <Moon size={15} className="text-indigo-300" />
            ) : (
              <Sun size={15} className="text-amber-300" />
            )}

            {isNight ? "Night Scenario" : "Day Scenario"}
          </div>
        </div>

        <div className="relative h-[460px]">
          <MapCanvas
            rainfall={rainfall}
            waterLevel={simulation.waterLevel}
            pumpOn={pumpOn}
            isNight={isNight}
          />

          <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] rounded-md border border-slate-600 bg-[#0c1726]/95 p-3">
            <p className="mb-2 text-[9px] font-bold tracking-wider text-slate-300">
              DIGITAL TWIN LAYERS
            </p>

            <Legend
              color="#8b5cf6"
              label="Verified reference location"
            />

            <Legend
              color="#22c55e"
              label="Demo pump station"
            />

            <Legend
              color="#38bdf8"
              label="Demo water sensor"
            />

            <Legend
              color="#f59e0b"
              label="Demo flood hotspot"
            />

            <Legend
              color="#06b6d4"
              label="Simulated water flow"
            />
          </div>

          <div className="absolute right-4 top-4 z-[1000] rounded border border-amber-500/30 bg-[#101b2b]/95 px-2 py-1.5">
            <p className="text-[9px] font-bold text-amber-300">
              ALL DYNAMIC DATA IS SIMULATED
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-2 border-t border-slate-800 px-4 py-3">
          <span className="text-[10px] text-slate-500">
            Satellite imagery · Esri
          </span>

          <span className="text-[10px] text-slate-500">
            Scenario time: {String(hour).padStart(2, "0")}:00 WIB
          </span>
        </div>
      </div>

      {/* SIMULATION CONTROL */}
      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        {/* ENVIRONMENT CONTROL */}
        <section className="panel p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Environmental Scenario
              </h3>

              <p className="mt-1 text-[10px] text-slate-500">
                Pengaturan kondisi lingkungan simulasi
              </p>
            </div>

            <Radio size={18} className="text-cyan-400" />
          </div>

          {/* TIME CONTROL */}
          <div className="mt-6">
            <div className="flex justify-between">
              <label className="text-xs text-slate-300">
                Time of Day
              </label>

              <span className="font-mono text-sm font-bold text-cyan-400">
                {String(hour).padStart(2, "0")}:00 WIB
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="23"
              value={hour}
              onChange={(e) =>
                updateScenario(() =>
                  setHour(Number(e.target.value))
                )
              }
              className="mt-4 w-full accent-cyan-400"
            />

            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-md bg-slate-800/50 p-3">
              {isNight ? (
                <Moon size={18} className="text-indigo-300" />
              ) : (
                <Sun size={18} className="text-amber-300" />
              )}

              <div>
                <p className="text-xs font-semibold text-slate-200">
                  {isNight
                    ? "Nighttime Environment"
                    : "Daytime Environment"}
                </p>

                <p className="text-[10px] text-slate-500">
                  Scenario visual based on selected time
                </p>
              </div>
            </div>
          </div>

          {/* RAINFALL CONTROL */}
          <div className="mt-7 border-t border-slate-800 pt-5">
            <div className="flex justify-between">
              <label className="text-xs text-slate-300">
                Rainfall Intensity
              </label>

              <span className="font-mono text-sm font-bold text-cyan-400">
                {rainfall} mm
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="150"
              step="5"
              value={rainfall}
              onChange={(e) =>
                updateScenario(() =>
                  setRainfall(Number(e.target.value))
                )
              }
              className="mt-4 w-full accent-cyan-400"
            />

            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>0 mm</span>
              <span>75 mm</span>
              <span>150 mm</span>
            </div>
          </div>
        </section>

        {/* PUMP CONTROL */}
        <section className="panel p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Infrastructure Simulation
              </h3>

              <p className="mt-1 text-[10px] text-slate-500">
                Simulasi kondisi rumah pompa
              </p>
            </div>

            <Zap size={18} className="text-emerald-400" />
          </div>

          <div className="mt-5 rounded-md border border-slate-700 bg-[#0c1726] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-200">
                  Demo Pump Station 01
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Simulated operational control
                </p>
              </div>

              <span
                className={`rounded px-2 py-1 text-[9px] font-bold ${
                  pumpOn
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {pumpOn ? "RUNNING" : "STOPPED"}
              </span>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() =>
                  updateScenario(() => setPumpOn(true))
                }
                className={`flex-1 rounded-md border py-2.5 text-xs font-bold ${
                  pumpOn
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                    : "border-slate-700 text-slate-400 hover:bg-slate-800"
                }`}
              >
                TURN ON
              </button>

              <button
                onClick={() =>
                  updateScenario(() => setPumpOn(false))
                }
                className={`flex-1 rounded-md border py-2.5 text-xs font-bold ${
                  !pumpOn
                    ? "border-red-500/40 bg-red-500/10 text-red-400"
                    : "border-slate-700 text-slate-400 hover:bg-slate-800"
                }`}
              >
                TURN OFF
              </button>
            </div>
          </div>

          {/* SIMULATION OUTPUT */}
          <div className="mt-4 rounded-md border border-slate-700 p-3">
            <p className="text-[10px] font-bold text-slate-400">
              SIMULATION OUTPUT
            </p>

            <div className="mt-3 flex justify-between text-xs">
              <span className="text-slate-400">
                Water level
              </span>

              <span className="font-mono text-slate-200">
                {simulation.waterLevel} cm
              </span>
            </div>

            <div className="mt-3 flex justify-between text-xs">
              <span className="text-slate-400">
                Risk indicator
              </span>

              <span
                className={`font-bold ${simulation.riskColor}`}
              >
                {simulation.risk}
              </span>
            </div>
          </div>

          <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
            Kontrol ini hanya mengubah model simulasi lokal.
            Tidak mengendalikan pompa fisik.
          </p>
        </section>
      </div>

      {/* DISCLAIMER */}
      <div className="rounded-md border border-amber-500/20 bg-amber-500/[0.04] p-3">
        <p className="text-[10px] leading-relaxed text-amber-200/80">
          Simulation disclaimer: Nilai muka air dan indikator risiko
          dihitung menggunakan formula ilustratif. Hasil ini bukan
          prediksi hidrologi tervalidasi dan tidak boleh digunakan
          sebagai peringatan banjir operasional.
        </p>
      </div>
    </div>
  );
}

// INDICATOR COMPONENT
function Indicator({
  label,
  value,
  unit,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  unit: string;
  icon: ElementType;
  color: string;
}) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-slate-400">{label}</p>
        <Icon size={17} className={color} />
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
        <span className={`font-mono text-xl font-bold ${color}`}>
          {value}
        </span>

        <span className="text-[10px] text-slate-500">
          {unit}
        </span>
      </div>
    </div>
  );
}

// MAP LEGEND COMPONENT
function Legend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="mb-1.5 flex items-center gap-2">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />

      <span className="text-[9px] text-slate-300">
        {label}
      </span>
    </div>
  );
}

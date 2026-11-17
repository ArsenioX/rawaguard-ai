
"use client";

import { useMemo } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useSimulation } from "@/context/SimulationContext";

// Profil dasar ilustratif untuk demonstrasi 24 jam.
const baseData = [
  { time: "00:00", rainfall: 12 },
  { time: "03:00", rainfall: 18 },
  { time: "06:00", rainfall: 25 },
  { time: "09:00", rainfall: 42 },
  { time: "12:00", rainfall: 35 },
  { time: "15:00", rainfall: 58 },
  { time: "18:00", rainfall: 46 },
  { time: "21:00", rainfall: 28 },
];

export default function RainfallChart() {
  const { rainfall } = useSimulation();

  // Menyesuaikan profil grafik berdasarkan slider simulasi.
  const data = useMemo(() => {
    const scale = rainfall / 65;

    return baseData.map((item) => ({
      ...item,
      rainfall: Math.round(item.rainfall * scale),
    }));
  }, [rainfall]);

  return (
    <section className="panel min-w-0 p-4 md:p-5">
      {/* CHART HEADER */}
      <div className="panel-header">
        <div>
          <p className="text-sm font-semibold text-slate-100">
            Rainfall Observation
          </p>

          <p className="mt-1 text-[10px] text-slate-500">
            Intensitas curah hujan · Rainfall intensity
          </p>
        </div>

        <span className="rounded border border-cyan-500/20 bg-cyan-500/5 px-2 py-1 text-[9px] font-bold text-cyan-400">
          SIMULATION DATA
        </span>
      </div>

      {/* CURRENT VALUE */}
      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-[10px] text-slate-500">
            Current Scenario
          </p>

          <p className="mt-1 font-mono text-2xl font-bold text-cyan-400">
            {rainfall} <span className="text-xs">mm</span>
          </p>
        </div>

        <p className="text-[9px] text-slate-500">
          Scenario synchronized
        </p>
      </div>

      {/* RAINFALL CHART */}
      <div className="mt-5 h-[225px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="rainFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#35bfd4"
                  stopOpacity={0.2}
                />

                <stop
                  offset="95%"
                  stopColor="#35bfd4"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#26364a"
              strokeDasharray="3 5"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#7589a1", fontSize: 10 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#7589a1", fontSize: 10 }}
              width={35}
              unit=" "
            />

            <Tooltip
              cursor={{
                stroke: "#607b92",
                strokeDasharray: "4 4",
              }}
              contentStyle={{
                background: "#101b2b",
                border: "1px solid #34465c",
                borderRadius: "6px",
                fontSize: "11px",
              }}
              labelStyle={{ color: "#dce8f4" }}
              formatter={(value) => [
                `${value ?? 0} mm`,
                "Rainfall",
              ]}
            />

            <Area
              type="monotone"
              dataKey="rainfall"
              stroke="#36c5dc"
              strokeWidth={2}
              fill="url(#rainFill)"
              activeDot={{ r: 4, fill: "#36c5dc" }}
              isAnimationActive
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* CHART FOOTER */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
        <span className="text-[10px] text-slate-500">
          Illustrative 24-hour scenario profile
        </span>

        <span className="font-mono text-[10px] text-cyan-400">
          UNIT: MM
        </span>
      </div>

      <p className="mt-3 text-[9px] leading-relaxed text-slate-500">
        Grafik merupakan profil simulasi yang diskalakan berdasarkan
        pengaturan curah hujan. Bukan hasil observasi sensor aktual.
      </p>
    </section>
  );
}

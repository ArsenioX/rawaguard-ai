"use client";

import { RotateCcw } from "lucide-react";

import { useSimulation } from "@/context/SimulationContext";
import { LIMITS, type ParameterSkenario } from "@/lib/waterBalance";

const GROUPS: {
  title: string;
  controls: { key: keyof ParameterSkenario; label: string; unit: string }[];
}[] = [
  {
    title: "Hujan",
    controls: [
      { key: "intensitas", label: "Intensitas Hujan", unit: "mm/jam" },
      { key: "durasi", label: "Durasi Hujan", unit: "jam" },
    ],
  },
  {
    title: "Pompa",
    controls: [
      { key: "jumlahPompa", label: "Jumlah Pompa Aktif", unit: "unit" },
      { key: "kapasitasPompa", label: "Kapasitas per Pompa", unit: "liter/detik" },
    ],
  },
];

export default function ScenarioPanel() {
  const { scenario, update, reset } = useSimulation();

  return (
    <section className="panel p-5" aria-labelledby="judul-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="judul-panel" className="text-lg font-bold">
          Panel Skenario
        </h2>
        <button type="button" className="btn no-print" onClick={reset}>
          <RotateCcw size={16} /> Atur ulang
        </button>
      </div>

      {GROUPS.map((group) => (
        <fieldset key={group.title} className="mt-4 border-t border-line pt-3">
          <legend className="pr-2 font-bold text-brand">{group.title}</legend>

          {group.controls.map(({ key, label, unit }) => (
            <div key={key} className="mt-3">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={key} className="font-semibold">
                  {label}
                </label>
                <output htmlFor={key} className="text-2xl font-bold tabular-nums">
                  {scenario[key]}{" "}
                  <span className="text-sm font-semibold text-ink-muted">{unit}</span>
                </output>
              </div>
              <input
                id={key}
                type="range"
                {...LIMITS[key]}
                value={scenario[key]}
                aria-valuetext={`${scenario[key]} ${unit}`}
                onChange={(e) => update({ [key]: Number(e.target.value) })}
                className="h-11 w-full accent-brand"
              />
              <div className="flex justify-between text-xs text-ink-muted">
                <span>{LIMITS[key].min}</span>
                <span>{LIMITS[key].max} {unit}</span>
              </div>
            </div>
          ))}
        </fieldset>
      ))}
    </section>
  );
}

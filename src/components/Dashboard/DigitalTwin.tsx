"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import MapLayerControl, {
  type LayerState,
} from "@/app/digital-twin/MapLayerControl";
import { useSimulation } from "@/context/SimulationContext";
import { SIMULATION_LABEL } from "@/lib/labels";

const loading = () => (
  <p className="flex h-full items-center justify-center text-ink-muted">
    Memuat peta…
  </p>
);

const MapCanvas = dynamic(() => import("./MapCanvas"), { ssr: false, loading });
// Baru diunduh saat operator memilih 3D.
const Map3D = dynamic(() => import("./Map3D"), { ssr: false, loading });

// Replika Digital: peta 2D (bawaan) dengan pilihan tampilan 3D.
export default function DigitalTwin() {
  const { scenario, waterLevel } = useSimulation();
  const [view, setView] = useState<"2D" | "3D">("2D");
  const [layers, setLayers] = useState<LayerState>({
    flood: true,
    priority: true,
    flow: true,
    devices: true,
  });

  const View = view === "2D" ? MapCanvas : Map3D;

  return (
    <section className="panel overflow-hidden" aria-labelledby="judul-peta">
      <div className="px-4 py-3">
        <h2 id="judul-peta" className="text-lg font-bold">
          Replika Digital · RT 12 &amp; RT 16 RW 04
        </h2>
        <p className="text-sm text-ink-muted">
          {SIMULATION_LABEL}. Batas wilayah dan genangan bersifat ilustratif.
        </p>
      </div>

      <div className="relative isolate h-[440px] border-t border-line">
        <View
          layers={layers}
          waterLevel={waterLevel}
          pumpCount={scenario.jumlahPompa}
        />

        <div
          role="group"
          aria-label="Tampilan peta"
          className="no-print absolute right-3 top-3 z-[1000] flex overflow-hidden rounded-lg border-2 border-brand bg-surface"
        >
          {(["2D", "3D"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`min-h-11 min-w-16 px-4 font-bold ${
                view === option ? "bg-brand text-surface" : "text-brand"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <MapLayerControl layers={layers} onChange={setLayers} />
    </section>
  );
}

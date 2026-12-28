"use client";

import Link from "next/link";

import { useSimulation } from "@/context/SimulationContext";
import { generateLocalAnalysis } from "@/lib/analysis";
import { riskTone } from "@/lib/labels";

import WaterGauge from "./WaterGauge";

export default function SituationCard() {
  const { scenario, waterLevel, risk } = useSimulation();
  const { recommendations } = generateLocalAnalysis(scenario);

  return (
    <section className="panel p-5" aria-labelledby="judul-kondisi">
      <h2 id="judul-kondisi" className="text-lg font-bold">
        Kondisi genangan
      </h2>

      <div className="mt-4 flex items-center gap-6">
        <WaterGauge level={waterLevel} />
        <div aria-live="polite">
          <p className="text-sm text-ink-muted">Muka air (simulasi)</p>
          <p className="text-6xl font-bold tabular-nums leading-none">
            {waterLevel}
            <span className="ml-1 text-2xl font-semibold">cm</span>
          </p>
          <p className={`mt-3 inline-block rounded-md px-3 py-1 font-bold ${riskTone(risk)}`}>
            Risiko {risk}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm text-ink-muted">
        Hujan {scenario.intensitas} mm/jam selama {scenario.durasi} jam,{" "}
        {scenario.jumlahPompa} pompa × {scenario.kapasitasPompa} liter/detik.{" "}
        <Link href="/atur-skenario" className="font-semibold text-brand underline">
          Ubah skenario
        </Link>
      </p>

      <h3 className="mt-5 border-t border-line pt-4 font-bold">
        Langkah yang disarankan
      </h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {recommendations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </section>
  );
}

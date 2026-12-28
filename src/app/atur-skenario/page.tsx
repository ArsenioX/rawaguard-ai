import type { Metadata } from "next";

import ImpactPanel from "@/components/Dashboard/ImpactPanel";
import ScenarioPanel from "@/components/Dashboard/ScenarioPanel";

export const metadata: Metadata = { title: "Atur Skenario | RawaGuard AI" };

export default function ScenarioPage() {
  return (
    <>
      <h1 className="text-2xl font-bold md:text-3xl">Atur Skenario</h1>
      <p className="mt-1 max-w-3xl text-ink-muted">
        Apa dampak perubahan curah hujan dan kapasitas pompa terhadap tinggi
        muka air? Ubah Skenario Simulasi di bawah ini.
      </p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <ScenarioPanel />
        <ImpactPanel />
      </div>
    </>
  );
}

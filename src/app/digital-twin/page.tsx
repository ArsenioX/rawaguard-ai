
"use client";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import DigitalTwin from "@/components/Dashboard/DigitalTwin";

export default function DigitalTwinPage() {
  return (
    <main className="min-h-screen bg-[#09111f] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Header />

          <div className="mx-auto max-w-[1800px] space-y-6 p-4 md:p-7">
            <section>
              <p className="text-xs font-semibold tracking-wider text-cyan-400">
                GEOSPATIAL OPERATIONS
              </p>

              <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                Digital Twin
              </h1>

              <p className="mt-2 text-xs text-slate-400">
                Pemetaan wilayah pilot dan simulasi kondisi lingkungan.
              </p>
            </section>

            <DigitalTwin />
          </div>
        </div>
      </div>
    </main>
  );
}

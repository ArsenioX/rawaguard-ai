import DigitalTwin from "@/components/Dashboard/DigitalTwin";
import DispatchPanel from "@/components/Dashboard/DispatchPanel";
import SituationCard from "@/components/Dashboard/SituationCard";

export default function DailySimulationPage() {
  return (
    <>
      <h1 className="text-2xl font-bold md:text-3xl">Simulasi Harian</h1>
      <p className="mt-1 max-w-3xl text-ink-muted">
        Bagaimana kondisi genangan dan langkah Micro-Dispatch saat ini di RT 12
        &amp; RT 16 RW 04?
      </p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <DigitalTwin />
        <SituationCard />
      </div>
      <div className="mt-5">
        <DispatchPanel />
      </div>
    </>
  );
}

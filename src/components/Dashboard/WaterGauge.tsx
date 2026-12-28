import { AMBANG_RISIKO, ASUMSI_MODEL } from "@/lib/waterBalance";

const BANDS = [
  { from: AMBANG_RISIKO.sangatTinggi, className: "bg-risk-severe-soft" },
  { from: AMBANG_RISIKO.tinggi, className: "bg-risk-high-soft" },
  { from: AMBANG_RISIKO.sedang, className: "bg-risk-moderate-soft" },
  { from: 0, className: "bg-risk-low-soft" },
];

// Papan duga air: penanda visual utama muka air simulasi.
export default function WaterGauge({ level }: { level: number }) {
  const max = ASUMSI_MODEL.batasMukaAir;
  const percent = (value: number) => `${(value / max) * 100}%`;

  return (
    <div className="flex h-44 gap-1.5" aria-hidden>
      <div className="relative w-8 text-right text-xs text-ink-muted">
        {[0, ...Object.values(AMBANG_RISIKO)].map((mark) => (
          <span key={mark} className="absolute right-0 translate-y-1/2" style={{ bottom: percent(mark) }}>
            {mark}
          </span>
        ))}
      </div>
      <div className="relative w-10 overflow-hidden rounded-md border border-ink">
        {BANDS.map((band, i) => (
          <div
            key={band.from}
            className={`absolute inset-x-0 ${band.className}`}
            style={{ bottom: percent(band.from), top: i ? percent(max - BANDS[i - 1].from) : 0 }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 border-t-4 border-brand-strong bg-brand/70 transition-[height]" style={{ height: percent(level) }} />
      </div>
    </div>
  );
}

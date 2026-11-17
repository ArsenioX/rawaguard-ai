
"use client";

import {
  Radio,
  Clock,
  Database,
  WifiOff,
} from "lucide-react";

type DataMode = "LIVE" | "SIMULATION" | "STALE" | "OFFLINE";

interface Props {
  mode: DataMode;
  updatedAt?: string;
  source: string;
}

export default function DataSourceStatus({
  mode,
  updatedAt,
  source,
}: Props) {
  const config = {
    LIVE: {
      label: "LIVE DATA",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      icon: Radio,
    },
    SIMULATION: {
      label: "SIMULATION",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      icon: Database,
    },
    STALE: {
      label: "STALE DATA",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      icon: Clock,
    },
    OFFLINE: {
      label: "OFFLINE",
      color: "text-red-400",
      bg: "bg-red-500/10",
      icon: WifiOff,
    },
  };

  const status = config[mode];
  const Icon = status.icon;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-800 bg-[#0c1726] px-3 py-3">
      <div className="flex items-center gap-2">
        <span className={`rounded p-2 ${status.bg}`}>
          <Icon size={15} className={status.color} />
        </span>

        <div>
          <p className={`text-[10px] font-bold ${status.color}`}>
            {status.label}
          </p>

          <p className="mt-1 text-[10px] text-slate-500">
            Source: {source}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="text-[9px] text-slate-500">
          LAST SCENARIO UPDATE
        </p>

        <p className="mt-1 font-mono text-[11px] text-slate-300">
          {updatedAt || "--:--:--"}
        </p>
      </div>
    </div>
  );
}

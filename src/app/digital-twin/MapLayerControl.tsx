
"use client";


interface MapLayerControlProps {
  floodVisible: boolean;
  priorityVisible: boolean;
  flowVisible: boolean;
  devicesVisible: boolean;
  onFloodChange: (value: boolean) => void;
  onPriorityChange: (value: boolean) => void;
  onFlowChange: (value: boolean) => void;
  onDevicesChange: (value: boolean) => void;
}

const layers = [
  {
    key: "flood",
    label: "Flood Simulation",
    description: "Zona genangan ilustratif",
    color: "#22d3ee",
  },
  {
    key: "priority",
    label: "Priority Area",
    description: "Batas area pemantauan",
    color: "#ef4444",
  },
  {
    key: "flow",
    label: "Water Flow Direction",
    description: "Arah aliran ilustratif",
    color: "#06b6d4",
  },
  {
    key: "devices",
    label: "Pump & Sensor",
    description: "Marker perangkat demo",
    color: "#22c55e",
  },
] as const;

export default function MapLayerControl({
  floodVisible,
  priorityVisible,
  flowVisible,
  devicesVisible,
  onFloodChange,
  onPriorityChange,
  onFlowChange,
  onDevicesChange,
}: MapLayerControlProps) {
  const values = {
    flood: floodVisible,
    priority: priorityVisible,
    flow: flowVisible,
    devices: devicesVisible,
  };

  const handlers = {
    flood: onFloodChange,
    priority: onPriorityChange,
    flow: onFlowChange,
    devices: onDevicesChange,
  };

  return (
    <div className="absolute right-4 top-4 z-[1000] w-[230px] rounded-lg border border-slate-600 bg-[#0c1726]/95 p-3 shadow-xl backdrop-blur">
      <div className="mb-3 border-b border-slate-700 pb-2">
        <p className="text-[10px] font-bold tracking-[0.16em] text-cyan-400">
          MAP OVERLAYS
        </p>
        <p className="mt-1 text-[10px] text-slate-400">
          Atur tampilan layer peta
        </p>
      </div>

      <div className="space-y-3">
        {layers.map((layer) => (
          <label
            key={layer.key}
            className="flex cursor-pointer items-start justify-between gap-3"
          >
            <div className="flex min-w-0 items-start gap-2">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: layer.color }}
              />

              <span className="min-w-0">
                <span className="block text-xs font-semibold text-slate-200">
                  {layer.label}
                </span>
                <span className="mt-0.5 block text-[9px] text-slate-500">
                  {layer.description}
                </span>
              </span>
            </div>

            <input
              type="checkbox"
              checked={values[layer.key]}
              onChange={(event) =>
                handlers[layer.key](event.target.checked)
              }
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-cyan-400"
              aria-label={`Toggle ${layer.label}`}
            />
          </label>
        ))}
      </div>

      <div className="mt-3 border-t border-slate-700 pt-2">
        <p className="text-[9px] leading-relaxed text-amber-300">
          SIMULATED DATA — NOT AN OFFICIAL FLOOD MAP
        </p>
      </div>
    </div>
  );
}

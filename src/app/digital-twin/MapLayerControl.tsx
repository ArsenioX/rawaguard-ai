"use client";

export const LAYERS = [
  { key: "flood", label: "Genangan simulasi", swatch: "bg-map-zone-1" },
  { key: "priority", label: "Area prioritas", swatch: "bg-map-priority" },
  { key: "flow", label: "Arah aliran", swatch: "bg-map-flow" },
  { key: "devices", label: "Pompa dan muka air", swatch: "bg-brand" },
] as const;

export type LayerState = Record<(typeof LAYERS)[number]["key"], boolean>;

// Sekaligus berfungsi sebagai legenda.
export default function MapLayerControl({
  layers,
  onChange,
}: {
  layers: LayerState;
  onChange: (layers: LayerState) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-4 py-2">
      <legend className="sr-only">Lapisan peta</legend>
      {LAYERS.map((layer) => (
        <label
          key={layer.key}
          className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"
        >
          <input
            type="checkbox"
            className="size-4 accent-brand"
            checked={layers[layer.key]}
            onChange={(event) =>
              onChange({ ...layers, [layer.key]: event.target.checked })
            }
          />
          <span className={`size-3 rounded-sm ${layer.swatch}`} aria-hidden />
          {layer.label}
        </label>
      ))}
    </fieldset>
  );
}

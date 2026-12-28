"use client";

import { useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";

import type { LayerState } from "@/app/digital-twin/MapLayerControl";
import {
  CENTER,
  FLOOD_ZONES,
  FLOW_ROUTES,
  GAUGE_POSITION,
  PRIORITY_BOUNDARY,
  PUMP_POSITION,
  type LatLng,
} from "@/data/rawaBuayaGeo";
import { ASUMSI_MODEL } from "@/lib/waterBalance";

// Tampilan 3D SKEMATIK (proyeksi isometrik SVG). Tanpa data elevasi;
// tinggi air diperbesar agar terlihat.
const METERS_PER_DEGREE = 111_000;
const HEIGHT_PER_CM = 0.35;

export default function Map3D({
  layers,
  waterLevel,
  pumpCount,
}: {
  layers: LayerState;
  waterLevel: number;
  pumpCount: number;
}) {
  const [angle, setAngle] = useState(30);
  const radians = (angle * Math.PI) / 180;

  // Koordinat dunia (meter) -> [x layar, y layar di permukaan tanah].
  const project = ([lat, lng]: LatLng, height = 0) => {
    const east = (lng - CENTER[1] - 0.0007) * METERS_PER_DEGREE;
    const south = (CENTER[0] - lat - 0.0006) * METERS_PER_DEGREE;
    const x = east * Math.cos(radians) - south * Math.sin(radians);
    const y = east * Math.sin(radians) + south * Math.cos(radians);
    return [x, y * 0.55 - height] as const;
  };
  const path = (points: LatLng[], height = 0) =>
    points.map((point) => project(point, height).join(",")).join(" ");

  const active = FLOOD_ZONES.filter((zone) => waterLevel >= zone.minWaterLevel);
  const outer = active.at(-1);
  const waterHeight = waterLevel * HEIGHT_PER_CM;

  // Sisi air digambar dari yang terjauh agar tumpang tindih benar.
  const walls = outer
    ? outer.positions
        .map((from, i) => {
          const to = outer.positions[(i + 1) % outer.positions.length];
          return {
            points: `${path([from, to])} ${path([to, from], waterHeight)}`,
            depth: project(from)[1] + project(to)[1],
          };
        })
        .sort((a, b) => a.depth - b.depth)
    : [];

  const [gx, gy] = project(GAUGE_POSITION);
  const [px, py] = project(PUMP_POSITION);
  const grid = Array.from({ length: 9 }, (_, i) => i - 4);
  const ground = (east: number, south: number): LatLng => [
    CENTER[0] - 0.0006 - south / METERS_PER_DEGREE,
    CENTER[1] + 0.0007 + east / METERS_PER_DEGREE,
  ];

  return (
    <div className="relative h-full w-full bg-surface-muted">
      <svg
        viewBox="-340 -250 680 450"
        className="h-full w-full"
        role="img"
        aria-label={`Skema 3D wilayah pilot, muka air simulasi ${waterLevel} sentimeter, ${pumpCount} pompa aktif`}
      >
        <polygon
          points={path([
            ground(-240, -240), ground(240, -240),
            ground(240, 240), ground(-240, 240),
          ])}
          className="fill-surface stroke-line-strong"
        />
        {grid.map((i) => (
          <g key={i} className="stroke-line" fill="none">
            <polyline points={path([ground(i * 60, -240), ground(i * 60, 240)])} />
            <polyline points={path([ground(-240, i * 60), ground(240, i * 60)])} />
          </g>
        ))}

        {layers.priority && (
          <polygon
            points={path(PRIORITY_BOUNDARY)}
            className="zone-priority"
            fillOpacity={0.08}
            strokeWidth={3}
            strokeDasharray="8 7"
          />
        )}

        {layers.flow &&
          FLOW_ROUTES.map((route, i) => (
            <polyline
              key={i}
              points={path(route)}
              className="water-flow"
              fill="none"
              strokeWidth={4}
            />
          ))}

        {layers.flood && outer && (
          <g className={outer.className}>
            {walls.map((wall, i) => (
              <polygon key={i} points={wall.points} fillOpacity={0.4} strokeOpacity={0.5} />
            ))}
            <polygon
              points={path(outer.positions, waterHeight)}
              fillOpacity={0.45}
              strokeWidth={2}
            />
            {active.slice(0, -1).map((zone) => (
              <polygon
                key={zone.name}
                points={path(zone.positions, waterHeight)}
                className={zone.className}
                fillOpacity={0.15}
              />
            ))}
          </g>
        )}

        {layers.devices && (
          <g fontSize="13" fontWeight="700">
            {/* Papan duga air */}
            <rect x={gx - 5} y={gy - ASUMSI_MODEL.batasMukaAir * HEIGHT_PER_CM} width="10" height={ASUMSI_MODEL.batasMukaAir * HEIGHT_PER_CM} className="fill-surface stroke-ink" />
            <rect x={gx - 5} y={gy - waterHeight} width="10" height={waterHeight} className="fill-brand" />
            {[50, 100, 150, 200, 250].map((cm) => (
              <line key={cm} x1={gx - 9} x2={gx + 5} y1={gy - cm * HEIGHT_PER_CM} y2={gy - cm * HEIGHT_PER_CM} className="stroke-ink" />
            ))}
            <text x={gx - 12} y={gy - waterHeight + 4} textAnchor="end" className="fill-ink stroke-surface" strokeWidth="4" paintOrder="stroke">
              {waterLevel} cm
            </text>

            <rect x={px - 13} y={py - 22} width="26" height="22" className={pumpCount ? "fill-brand stroke-ink" : "fill-risk-severe stroke-ink"} />
            <text x={px} y={py - 30} textAnchor="middle" className="fill-ink stroke-surface" strokeWidth="4" paintOrder="stroke">
              Pompa: {pumpCount} unit
            </text>
          </g>
        )}
      </svg>

      <p className="absolute left-3 top-3 max-w-[55%] rounded-md border border-line bg-surface px-3 py-1.5 text-xs text-ink-muted">
        Skema 3D, tanpa data elevasi. Tinggi air diperbesar.
        {!outer && " Belum ada genangan (di bawah 100 cm)."}
      </p>

      <div className="no-print absolute bottom-3 right-3 flex gap-2">
        <button type="button" className="btn" onClick={() => setAngle(angle - 30)} aria-label="Putar ke kiri">
          <RotateCcw size={18} />
        </button>
        <button type="button" className="btn" onClick={() => setAngle(angle + 30)} aria-label="Putar ke kanan">
          <RotateCw size={18} />
        </button>
      </div>
    </div>
  );
}

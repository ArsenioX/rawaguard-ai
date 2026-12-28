"use client";

import { Polygon, Tooltip } from "react-leaflet";

import { FLOOD_ZONES } from "@/data/rawaBuayaGeo";

export default function FloodSimulation({
  visible,
  waterLevel,
}: {
  visible: boolean;
  waterLevel: number;
}) {
  if (!visible) return null;

  return FLOOD_ZONES.filter((zone) => waterLevel >= zone.minWaterLevel).map(
    (zone) => (
      <Polygon
        key={zone.name}
        positions={zone.positions}
        className={zone.className}
        pathOptions={{ weight: 2, fillOpacity: 0.28 }}
      >
        <Tooltip sticky>{zone.name}</Tooltip>
      </Polygon>
    )
  );
}

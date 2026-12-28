"use client";

import { Polygon } from "react-leaflet";

import { PRIORITY_BOUNDARY } from "@/data/rawaBuayaGeo";

export default function PriorityArea({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <Polygon
      positions={PRIORITY_BOUNDARY}
      className="zone-priority"
      pathOptions={{
        weight: 3,
        fillOpacity: 0.06,
        dashArray: "8 7",
      }}
      interactive={false}
    />
  );
}

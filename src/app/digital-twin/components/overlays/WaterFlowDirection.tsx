"use client";

import { Polyline } from "react-leaflet";

import { FLOW_ROUTES } from "@/data/rawaBuayaGeo";

export default function WaterFlowDirection({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return FLOW_ROUTES.map((positions, index) => (
    <Polyline
      key={index}
      positions={positions}
      className="water-flow"
      pathOptions={{ weight: 4 }}
      interactive={false}
    />
  ));
}

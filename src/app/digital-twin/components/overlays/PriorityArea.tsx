
"use client";

import { Polygon } from "react-leaflet";

interface PriorityAreaProps {
  visible: boolean;
}

const priorityBoundary: [number, number][] = [
  [-6.17015, 106.73465],
  [-6.16995, 106.73555],
  [-6.17055, 106.73635],
  [-6.17145, 106.73640],
  [-6.17190, 106.73570],
  [-6.17155, 106.73480],
  [-6.17085, 106.73435],
];

export default function PriorityArea({
  visible,
}: PriorityAreaProps) {
  if (!visible) return null;

  return (
    <Polygon
      positions={priorityBoundary}
      pathOptions={{
        color: "#ef4444",
        weight: 2.5,
        opacity: 1,
        fillColor: "#ef4444",
        fillOpacity: 0.07,
        dashArray: "8 7",
      }}
    />
  );
}

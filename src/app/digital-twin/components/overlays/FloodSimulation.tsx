
"use client";

import { Polygon } from "react-leaflet";

interface FloodSimulationProps {
  visible: boolean;
  waterLevel: number;
  rainfall: number;
}

type FloodZone = {
  id: string;
  name: string;
  minWaterLevel: number;
  color: string;
  positions: [number, number][];
};

// Seluruh koordinat merupakan ilustrasi untuk prototype.
// Bukan hasil survei batas genangan atau bangunan.

const floodZones: FloodZone[] = [
  {
    id: "flood-zone-1",
    name: "Zona Genangan Awal",
    minWaterLevel: 100,
    color: "#22d3ee",
    positions: [
      [-6.17035, 106.73475],
      [-6.17010, 106.73515],
      [-6.17025, 106.73565],
      [-6.17065, 106.73605],
      [-6.17115, 106.73610],
      [-6.17135, 106.73560],
      [-6.17105, 106.73500],
    ],
  },
  {
    id: "flood-zone-2",
    name: "Zona Genangan Menengah",
    minWaterLevel: 150,
    color: "#2563eb",
    positions: [
      [-6.16975, 106.73415],
      [-6.16950, 106.73475],
      [-6.16980, 106.73545],
      [-6.17015, 106.73610],
      [-6.17075, 106.73655],
      [-6.17140, 106.73635],
      [-6.17175, 106.73575],
      [-6.17135, 106.73515],
      [-6.17075, 106.73455],
    ],
  },
  {
    id: "flood-zone-3",
    name: "Zona Genangan Intensitas Tinggi",
    minWaterLevel: 200,
    color: "#7c3aed",
    positions: [
      [-6.16925, 106.73385],
      [-6.16895, 106.73445],
      [-6.16920, 106.73515],
      [-6.16965, 106.73585],
      [-6.17025, 106.73655],
      [-6.17105, 106.73690],
      [-6.17175, 106.73655],
      [-6.17205, 106.73585],
      [-6.17170, 106.73515],
      [-6.17110, 106.73455],
      [-6.17025, 106.73405],
    ],
  },
];

export default function FloodSimulation({
  visible,
  waterLevel,
  rainfall,
}: FloodSimulationProps) {
  if (!visible) return null;

  const safeWaterLevel = Math.max(
    0,
    Math.min(250, waterLevel)
  );

  const safeRainfall = Math.max(
    0,
    Math.min(150, rainfall)
  );

  // Curah hujan memengaruhi intensitas visual,
  // sedangkan tinggi muka air menentukan zona yang ditampilkan.
  const rainfallIntensity = safeRainfall / 150;

  const getOpacity = (index: number) => {
    const baseOpacity = 0.22 + rainfallIntensity * 0.12;
    return Math.min(0.42, baseOpacity + index * 0.04);
  };

  const activeZones = floodZones.filter(
    (zone) => safeWaterLevel >= zone.minWaterLevel
  );

  return (
    <>
      {activeZones.map((zone, index) => (
        <Polygon
          key={zone.id}
          positions={zone.positions}
          pathOptions={{
            color: zone.color,
            weight: 1.5,
            opacity: 0.9,
            fillColor: zone.color,
            fillOpacity: getOpacity(index),
            lineJoin: "round",
          }}
        >
          <></>
        </Polygon>
      ))}
    </>
  );
}


"use client";

import { Polyline, Marker } from "react-leaflet";
import { divIcon } from "leaflet";

interface WaterFlowDirectionProps {
  visible: boolean;
}

type FlowRoute = {
  id: string;
  positions: [number, number][];
  color: string;
  weight: number;
  duration: string;
  delay: string;
};

// Koordinat merupakan jalur aliran ilustratif.
// Bukan hasil pemetaan drainase atau analisis hidrologi.

const flowRoutes: FlowRoute[] = [
  {
    id: "main-flow",
    color: "#06b6d4",
    weight: 5,
    duration: "1.5s",
    delay: "0s",
    positions: [
      [-6.16825, 106.73300],
      [-6.16875, 106.73365],
      [-6.16930, 106.73415],
      [-6.16985, 106.73475],
      [-6.17045, 106.73535],
      [-6.17095, 106.73575],
    ],
  },
  {
    id: "secondary-flow-1",
    color: "#38bdf8",
    weight: 4,
    duration: "2s",
    delay: "0.4s",
    positions: [
      [-6.16865, 106.73610],
      [-6.16905, 106.73575],
      [-6.16950, 106.73535],
      [-6.17005, 106.73505],
      [-6.17065, 106.73475],
    ],
  },
  {
    id: "secondary-flow-2",
    color: "#22d3ee",
    weight: 3.5,
    duration: "1.8s",
    delay: "0.8s",
    positions: [
      [-6.16935, 106.73290],
      [-6.16975, 106.73345],
      [-6.17015, 106.73395],
      [-6.17065, 106.73445],
      [-6.17115, 106.73490],
    ],
  },
];

// Menghitung posisi panah pada jalur.
function getArrowPosition(
  positions: [number, number][]
): [number, number] {
  const start = positions[0];
  const end = positions[positions.length - 1];

  const progress = 0.72;

  return [
    start[0] + (end[0] - start[0]) * progress,
    start[1] + (end[1] - start[1]) * progress,
  ];
}

// Menghitung rotasi panah berdasarkan arah koordinat.
function getArrowAngle(
  positions: [number, number][]
): number {
  const start = positions[0];
  const end = positions[positions.length - 1];

  const deltaLat = end[0] - start[0];
  const deltaLng = end[1] - start[1];

  return (
    (Math.atan2(deltaLng, -deltaLat) * 180) /
    Math.PI
  );
}

// Membuat ikon panah Leaflet.
function createArrowIcon(
  color: string,
  angle: number
) {
  return divIcon({
    className: "water-flow-arrow-icon",
    html: `
      <div
        class="water-flow-arrow"
        style="
          color: ${color};
          transform: rotate(${angle}deg);
        "
      >
        ▲
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function WaterFlowDirection({
  visible,
}: WaterFlowDirectionProps) {
  if (!visible) return null;

  return (
    <>
      {flowRoutes.map((route) => {
        const arrowPosition = getArrowPosition(
          route.positions
        );

        const arrowAngle = getArrowAngle(
          route.positions
        );

        return (
          <div key={route.id}>
            {/* Jalur aliran utama */}

            <Polyline
              positions={route.positions}
              pathOptions={{
                color: route.color,
                weight: route.weight,
                opacity: 0.9,
                dashArray: "3 13",
                lineCap: "round",
                className: `water-flow-line ${route.id}`,
              }}
              interactive={false}
            />

            {/* Garis cahaya di bawah aliran */}

            <Polyline
              positions={route.positions}
              pathOptions={{
                color: route.color,
                weight: route.weight + 5,
                opacity: 0.13,
                lineCap: "round",
                className: "water-flow-glow",
              }}
              interactive={false}
            />

            {/* Penunjuk arah aliran */}

            <Marker
              position={arrowPosition}
              icon={createArrowIcon(
                route.color,
                arrowAngle
              )}
              interactive={false}
              keyboard={false}
            />
          </div>
        );
      })}

      <style jsx global>{`
        .water-flow-line {
          stroke-dasharray: 3 13;
          stroke-linecap: round;
          animation: waterFlowMove 1.5s linear infinite;
          filter: drop-shadow(0 0 3px #06b6d4);
        }

        .main-flow {
          animation-duration: 1.5s;
        }

        .secondary-flow-1 {
          animation-duration: 2s;
        }

        .secondary-flow-2 {
          animation-duration: 1.8s;
        }

        .water-flow-glow {
          stroke-linecap: round;
          pointer-events: none;
        }

        .water-flow-arrow-icon {
          background: transparent;
          border: none;
        }

        .water-flow-arrow {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 23px;
          font-weight: 900;
          line-height: 1;
          text-shadow:
            0 0 5px #ffffff,
            0 0 10px currentColor,
            0 0 15px currentColor;
          animation: waterArrowPulse 1.2s ease-in-out infinite;
        }

        @keyframes waterFlowMove {
          from {
            stroke-dashoffset: 0;
          }

          to {
            stroke-dashoffset: -64;
          }
        }

        @keyframes waterArrowPulse {
          0%, 100% {
            opacity: 0.75;
            scale: 0.9;
          }

          50% {
            opacity: 1;
            scale: 1.12;
          }
        }
      `}</style>
    </>
  );
}

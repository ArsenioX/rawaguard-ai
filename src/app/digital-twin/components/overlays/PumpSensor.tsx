
"use client";

import { Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";

interface PumpSensorProps {
  visible: boolean;
  pumpOn: boolean;
  waterLevel: number;
}

const pumpPosition: [number, number] = [
  -6.1687, 106.7351,
];

const sensorPosition: [number, number] = [
  -6.1705, 106.7332,
];

function createIcon(
  symbol: string,
  label: string,
  color: string,
  value: string
) {
  return divIcon({
    className: "custom-device-icon",
    html: `
      <div class="device-marker">
        <div class="device-marker-core" style="--device-color:${color}">
          <span>${symbol}</span>
        </div>
        <div class="device-marker-label">${label}</div>
        <div class="device-marker-value">${value}</div>
      </div>
    `,
    iconSize: [64, 66],
    iconAnchor: [32, 28],
    popupAnchor: [0, -30],
  });
}

export default function PumpSensor({
  visible,
  pumpOn,
  waterLevel,
}: PumpSensorProps) {
  if (!visible) return null;

  const pumpIcon = createIcon(
    "⚡",
    "PUMP",
    pumpOn ? "#22c55e" : "#ef4444",
    pumpOn ? "ON" : "OFF"
  );

  const sensorIcon = createIcon(
    "◉",
    "SENSOR",
    "#38bdf8",
    `${waterLevel} cm`
  );

  return (
    <>
      <Marker
        position={pumpPosition}
        icon={pumpIcon}
      >
        <Popup>
          <strong>Demo Pump Station 01</strong>
          <br />
          Status: {pumpOn ? "RUNNING" : "STOPPED"}
          <br />
          Lokasi ilustratif.
          <br />
          Tidak terhubung ke pompa fisik.
        </Popup>
      </Marker>

      <Marker
        position={sensorPosition}
        icon={sensorIcon}
      >
        <Popup>
          <strong>Demo Water Level Sensor</strong>
          <br />
          Simulated reading: {waterLevel} cm
          <br />
          Bukan pengukuran sensor aktual.
        </Popup>
      </Marker>
    </>
  );
}

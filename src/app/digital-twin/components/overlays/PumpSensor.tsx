"use client";

import { divIcon } from "leaflet";
import { Marker, Popup } from "react-leaflet";

import { GAUGE_POSITION, PUMP_POSITION } from "@/data/rawaBuayaGeo";

const pin = (text: string, off = false) =>
  divIcon({
    className: "device-icon",
    html: `<span class="device-pin${off ? " device-pin-off" : ""}">${text}</span>`,
    iconSize: [0, 0],
  });

export default function PumpSensor({
  visible,
  pumpCount,
  waterLevel,
}: {
  visible: boolean;
  pumpCount: number;
  waterLevel: number;
}) {
  if (!visible) return null;

  return (
    <>
      <Marker
        position={PUMP_POSITION}
        icon={pin(`Pompa: ${pumpCount} unit`, pumpCount === 0)}
      >
        <Popup>
          <strong>Rumah pompa (ilustratif)</strong>
          <br />
          {pumpCount} unit aktif dalam skenario. Tidak terhubung ke pompa fisik.
        </Popup>
      </Marker>

      <Marker position={GAUGE_POSITION} icon={pin(`Muka air: ${waterLevel} cm`)}>
        <Popup>
          <strong>Titik muka air (ilustratif)</strong>
          <br />
          Angka berasal dari model, bukan pembacaan sensor.
        </Popup>
      </Marker>
    </>
  );
}

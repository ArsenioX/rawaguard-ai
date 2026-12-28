"use client";

import { useLayoutEffect, useState } from "react";
import {
  CircleMarker,
  LayersControl,
  MapContainer,
  Popup,
  TileLayer,
  ZoomControl,
} from "react-leaflet";

import type { LayerState } from "@/app/digital-twin/MapLayerControl";
import FloodSimulation from "@/app/digital-twin/components/overlays/FloodSimulation";
import PriorityArea from "@/app/digital-twin/components/overlays/PriorityArea";
import PumpSensor from "@/app/digital-twin/components/overlays/PumpSensor";
import WaterFlowDirection from "@/app/digital-twin/components/overlays/WaterFlowDirection";
import { CENTER } from "@/data/rawaBuayaGeo";

// Peta 2D (tampilan bawaan).
export default function MapCanvas({
  layers,
  waterLevel,
  pumpCount,
}: {
  layers: LayerState;
  waterLevel: number;
  pumpCount: number;
}) {
  // Cache Components menyembunyikan halaman (React Activity), bukan membuangnya.
  // react-leaflet menghapus peta saat disembunyikan, jadi container harus dibuat
  // ulang ketika halaman tampil lagi. Jangan hapus pengaman ini.
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return (
    <MapContainer
      center={CENTER}
      zoom={16}
      zoomControl={false}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <ZoomControl zoomInTitle="Perbesar" zoomOutTitle="Perkecil" />
      <LayersControl position="bottomleft">
        <LayersControl.BaseLayer checked name="Peta jalan">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; kontributor OpenStreetMap"
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Citra satelit">
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="Citra &copy; Esri, Maxar, Earthstar Geographics"
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
      </LayersControl>

      <CircleMarker
        center={CENTER}
        radius={7}
        className="map-reference"
        pathOptions={{ weight: 2, fillOpacity: 1 }}
      >
        <Popup>Titik referensi wilayah Rawa Buaya.</Popup>
      </CircleMarker>

      <FloodSimulation visible={layers.flood} waterLevel={waterLevel} />
      <PriorityArea visible={layers.priority} />
      <WaterFlowDirection visible={layers.flow} />
      <PumpSensor
        visible={layers.devices}
        pumpCount={pumpCount}
        waterLevel={waterLevel}
      />
    </MapContainer>
  );
}

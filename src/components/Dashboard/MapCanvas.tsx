"use client";

import { useState, useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  LayersControl,
  CircleMarker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import FloodSimulation from "@/app/digital-twin/components/overlays/FloodSimulation";
import PriorityArea from "@/app/digital-twin/components/overlays/PriorityArea";
import WaterFlowDirection from "@/app/digital-twin/components/overlays/WaterFlowDirection";
import PumpSensor from "@/app/digital-twin/components/overlays/PumpSensor";
import MapLayerControl from "@/app/digital-twin/MapLayerControl";

interface MapCanvasProps {
  rainfall: number;
  waterLevel: number;
  pumpOn: boolean;
  isNight: boolean;
}

const CENTER: [number, number] = [-6.16958, 106.73422];


export default function MapCanvas({
  rainfall,
  waterLevel,
  pumpOn,
  isNight,
}: MapCanvasProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const [floodVisible, setFloodVisible] = useState(true);
  const [priorityVisible, setPriorityVisible] = useState(true);
  const [flowVisible, setFlowVisible] = useState(true);
  const [devicesVisible, setDevicesVisible] = useState(true);

  if (!mounted) {
    return <div className="relative h-full w-full" />;
  }

  return (
    <div className="relative h-full w-full">
 <MapContainer
  center={CENTER}
  zoom={16}
  scrollWheelZoom
  className="h-full w-full"
>

        <LayersControl position="topright">
          <LayersControl.BaseLayer
            checked
            name="Satellite Imagery"
          >
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community"
              maxZoom={19}
              className={isNight ? "night-imagery" : ""}
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Street Map">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
              maxZoom={19}
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* REFERENCE LOCATION */}

        <CircleMarker
          center={CENTER}
          radius={7}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: "#8b5cf6",
            fillOpacity: 1,
          }}
        >
          <Popup>
            <strong>Rawa Buaya Reference Area</strong>
            <br />
            Referensi lokasi geografis.
          </Popup>
        </CircleMarker>

        {/* FLOOD SIMULATION */}

        <FloodSimulation
          visible={floodVisible}
          waterLevel={waterLevel}
          rainfall={rainfall}
        />

        {/* PRIORITY AREA */}

        <PriorityArea
          visible={priorityVisible}
        />

        {/* WATER FLOW */}

        <WaterFlowDirection
          visible={flowVisible}
        />

        {/* PUMP AND SENSOR */}

        <PumpSensor
          visible={devicesVisible}
          pumpOn={pumpOn}
          waterLevel={waterLevel}
        />
      </MapContainer>

      {/* MAP LAYER CONTROL */}

      <MapLayerControl
        floodVisible={floodVisible}
        priorityVisible={priorityVisible}
        flowVisible={flowVisible}
        devicesVisible={devicesVisible}
        onFloodChange={setFloodVisible}
        onPriorityChange={setPriorityVisible}
        onFlowChange={setFlowVisible}
        onDevicesChange={setDevicesVisible}
      />

      {/* MAP ANIMATIONS AND DEVICE STYLES */}

      <style jsx global>{`
        .night-imagery {
          filter: brightness(0.62) saturate(0.75);
        }

        .custom-device-icon {
          background: transparent;
          border: none;
        }

        .device-marker {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 64px;
          font-family: Arial, sans-serif;
          pointer-events: none;
        }

        .device-marker-core {
          width: 31px;
          height: 31px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 50%;
          background: #0c1726;
          border: 2px solid var(--device-color);
          box-shadow: 0 0 12px var(--device-color);
          color: var(--device-color);
          font-size: 16px;
        }

        .device-marker-label {
          margin-top: 3px;
          padding: 2px 5px;
          border-radius: 3px;
          background: #0c1726;
          color: #e2e8f0;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        .device-marker-value {
          margin-top: 2px;
          color: #38bdf8;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .water-flow-line {
          stroke-dasharray: 10 12;
          animation: waterFlow 1.3s linear infinite;
        }

        @keyframes waterFlow {
          from {
            stroke-dashoffset: 0;
          }
          to {
            stroke-dashoffset: -44;
          }
        }

        .leaflet-popup-content-wrapper,
        .leaflet-popup-tip {
          background: #101b2b;
          color: #e2e8f0;
          border: 1px solid #334155;
        }

        .leaflet-popup-content {
          font-size: 11px;
          line-height: 1.7;
        }
      `}</style>

      {/* SIMULATION DISCLAIMER */}

      <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] rounded border border-amber-500/50 bg-[#0c1726]/95 px-3 py-2">
        <p className="text-[9px] font-bold tracking-wider text-amber-300">
          ALL DYNAMIC DATA IS SIMULATED
        </p>
      </div>
    </div>
  );
}
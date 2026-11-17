
"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface SimulationContextType {
  rainfall: number;
  hour: number;
  pumpOn: boolean;
  waterLevel: number;
  risk: string;
  riskColor: string;
  isNight: boolean;
  lastUpdated: string;
  setRainfall: (value: number) => void;
  setHour: (value: number) => void;
  setPumpOn: (value: boolean) => void;
}

const SimulationContext =
  createContext<SimulationContextType | undefined>(undefined);

export function SimulationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [rainfall, setRainfallState] = useState(65);
  const [hour, setHourState] = useState(22);
  const [pumpOn, setPumpOnState] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(
    "Belum ada perubahan"
  );

  const updateRainfall = (value: number) => {
    setRainfallState(value);
    setLastUpdated(new Date().toLocaleTimeString("id-ID"));
  };

  const updateHour = (value: number) => {
    setHourState(value);
    setLastUpdated(new Date().toLocaleTimeString("id-ID"));
  };

  const updatePump = (value: boolean) => {
    setPumpOnState(value);
    setLastUpdated(new Date().toLocaleTimeString("id-ID"));
  };

  const simulation = useMemo(() => {
    const base = 60 + rainfall * 0.8;
    const pumpEffect = pumpOn ? 0 : 25;

    const waterLevel = Math.round(
      Math.min(250, base + pumpEffect)
    );

    const risk =
      waterLevel < 100
        ? "LOW"
        : waterLevel < 150
        ? "MODERATE"
        : waterLevel < 200
        ? "HIGH"
        : "VERY HIGH";

    const riskColor =
      waterLevel < 100
        ? "text-emerald-400"
        : waterLevel < 150
        ? "text-yellow-400"
        : waterLevel < 200
        ? "text-orange-400"
        : "text-red-400";

    return { waterLevel, risk, riskColor };
  }, [rainfall, pumpOn]);

  const isNight = hour < 6 || hour >= 18;

  const value: SimulationContextType = {
    rainfall,
    hour,
    pumpOn,
    waterLevel: simulation.waterLevel,
    risk: simulation.risk,
    riskColor: simulation.riskColor,
    isNight,
    lastUpdated,
    setRainfall: updateRainfall,
    setHour: updateHour,
    setPumpOn: updatePump,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);

  if (!context) {
    throw new Error(
      "useSimulation must be used inside SimulationProvider"
    );
  }

  return context;
}

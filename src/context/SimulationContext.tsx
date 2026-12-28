"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  hitungNeracaAir,
  SKENARIO_BAWAAN,
  type ParameterSkenario,
} from "@/lib/waterBalance";

type SimulationContextType = {
  scenario: ParameterSkenario;
  waterLevel: number;
  risk: string;
  update: (changes: Partial<ParameterSkenario>) => void;
  reset: () => void;
};

const SimulationContext = createContext<SimulationContextType | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState(SKENARIO_BAWAAN);
  const { mukaAir: waterLevel, kategori } = hitungNeracaAir(scenario);

  return (
    <SimulationContext.Provider
      value={{
        scenario,
        waterLevel,
        risk: kategori,
        update: (changes) =>
          setScenario((current) => ({ ...current, ...changes })),
        reset: () => setScenario(SKENARIO_BAWAAN),
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);

  if (!context) {
    throw new Error("useSimulation harus dipakai di dalam SimulationProvider");
  }

  return context;
}

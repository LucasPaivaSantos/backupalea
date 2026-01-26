"use client";

import { createContext, useContext, useState } from "react";
import { MapMode } from "../types/mapMode";

type MapModeContextType = {
  mode: MapMode;
  setMode: (mode: MapMode) => void;
};

const MapModeContext = createContext<MapModeContextType | null>(null);

export function MapModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<MapMode>("view");

  return (
    <MapModeContext.Provider value={{ mode, setMode }}>
      {children}
    </MapModeContext.Provider>
  );
}

export function useMapMode() {
  const ctx = useContext(MapModeContext);
  if (!ctx) throw new Error("useMapMode must be used inside MapModeProvider");
  return ctx;
}

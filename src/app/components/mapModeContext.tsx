"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { MapMode } from "@/app/types/mapMode";

type MapModeContextType = {
  mode: MapMode;
  setMode: (mode: MapMode) => void;

  isMoving: boolean;
  setIsMoving: (moving: boolean) => void;
};

const MapModeContext = createContext<MapModeContextType | undefined>(undefined);

export function MapModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<MapMode>("view");
  const [isMoving, setIsMoving] = useState(false);

  return (
    <MapModeContext.Provider
      value={{
        mode,
        setMode,
        isMoving,
        setIsMoving,
      }}
    >
      {children}
    </MapModeContext.Provider>
  );
}

export function useMapMode() {
  const context = useContext(MapModeContext);
  if (!context) {
    throw new Error("useMapMode must be used within a MapModeProvider");
  }
  return context;
}

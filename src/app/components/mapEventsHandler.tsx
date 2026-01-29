"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapEvents } from "react-leaflet/hooks";
import { useMapMode } from "./mapModeContext";

export function MapEventsHandler({
  onBoundsChange,
  onZoomChange,
}: {
  onBoundsChange: (b: L.LatLngBounds) => void;
  onZoomChange: (z: number) => void;
}) {
  const { setIsMoving } = useMapMode();

  const map = useMapEvents({
    movestart: () => {
      setIsMoving(true);
    },

    moveend: () => {
      setIsMoving(false);
      onBoundsChange(map.getBounds());
    },

    zoomend: () => {
      onZoomChange(map.getZoom());
      onBoundsChange(map.getBounds());
    },
  });

  useEffect(() => {
    onZoomChange(map.getZoom());
    onBoundsChange(map.getBounds());
  }, []);

  return null;
}

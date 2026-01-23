"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapEvents } from "react-leaflet/hooks";

type MapEventsHandlerProps = {
  onBoundsChange: (bounds: L.LatLngBounds) => void;
};

export default function MapEventsHandler({
  onBoundsChange,
}: MapEventsHandlerProps) {
  const map = useMapEvents({
    moveend() {
      onBoundsChange(map.getBounds());
    },
    zoomend() {
      onBoundsChange(map.getBounds());
    },
  });

  // dispara uma vez ao montar
  useEffect(() => {
    onBoundsChange(map.getBounds());
  }, []);

  return null;
}

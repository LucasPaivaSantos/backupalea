"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapEvents } from "react-leaflet/hooks";

type MapEventsHandlerProps = {
  onBoundsChangeAction: (bounds: L.LatLngBounds) => void;
};

export default function MapEventsHandler({
  onBoundsChangeAction,
}: MapEventsHandlerProps) {
  const map = useMapEvents({
    moveend() {
      onBoundsChangeAction(map.getBounds());
    },
    zoomend() {
      onBoundsChangeAction(map.getBounds());
    },
  });

  // dispara uma vez ao montar
  useEffect(() => {
    onBoundsChangeAction(map.getBounds());
  }, []);

  return null;
}

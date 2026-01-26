"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapEvents } from "react-leaflet/hooks";

// type MapEventsHandlerProps = {
//   onBoundsChangeAction: (bounds: L.LatLngBounds) => void;
//   onZoomChangeAction: (zoom: number) => void;
// };

export function MapEventsHandler({
  onBoundsChange,
  onZoomChange,
}: {
  onBoundsChange: (b: L.LatLngBounds) => void;
  onZoomChange: (z: number) => void;
}) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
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

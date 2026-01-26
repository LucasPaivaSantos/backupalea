"use client";

import { Polygon, useMapEvents } from "react-leaflet";
import { useState } from "react";
import L from "leaflet";

export function CreateRegionMode() {
  const [points, setPoints] = useState<L.LatLng[]>([]);

  useMapEvents({
    click(e) {
      setPoints((prev) => [...prev, e.latlng]);
    },
    contextmenu() {
      // botão direito → remove último ponto
      setPoints((prev) => prev.slice(0, -1));
    },
  });

  if (points.length < 2) return null;

  return (
    <Polygon
      positions={points}
      pathOptions={{
        color: "orange",
        fillOpacity: 0.3,
      }}
    />
  );
}

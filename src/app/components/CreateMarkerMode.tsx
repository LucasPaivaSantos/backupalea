"use client";

import { Marker, Popup, useMapEvents } from "react-leaflet";
import { useState } from "react";
import L from "leaflet";

export function CreateMarkerMode() {
  const [position, setPosition] = useState<L.LatLng | null>(null);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  if (!position) return null;

  return (
    <Marker position={position}>
      <Popup>
        Marker em rascunho <br />
        (salvar depois)
      </Popup>
    </Marker>
  );
}

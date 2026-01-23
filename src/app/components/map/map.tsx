"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  GeoJSON,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import { Place } from "@/app/types/place";
import { Region } from "@/app/types/region";
import { getRegionsInBounds } from "@/app/serverActions/region";
import { useViewportData } from "./hooks/useViewportData";

/* =========================
   Fix do ícone do Marker
========================= */

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

/* =========================
   Adapter de fetch (polígonos)
========================= */

const fetchRegions = async (
  bbox: {
    minLat: number;
    minLng: number;
    maxLat: number;
    maxLng: number;
  },
  _signal?: AbortSignal,
): Promise<Region[]> => {
  // Server Actions não suportam AbortSignal — ignoramos
  return getRegionsInBounds(bbox);
};

/* =========================
   Handler de eventos do mapa
========================= */

type MapEventsHandlerProps = {
  onBoundsChange: (bounds: L.LatLngBounds) => void;
  onZoomChange: (zoom: number) => void;
};

function MapEventsHandler({
  onBoundsChange,
  onZoomChange,
}: MapEventsHandlerProps) {
  const map = useMapEvents({
    moveend: () => {
      onBoundsChange(map.getBounds());
    },
    zoomend: () => {
      onZoomChange(map.getZoom());
      onBoundsChange(map.getBounds());
    },
  });

  // dispara uma vez ao montar
  useEffect(() => {
    onZoomChange(map.getZoom());
    onBoundsChange(map.getBounds());
  }, []);

  return null;
}

/* =========================
   Componente principal
========================= */

type MapProps = {
  initialCenter: Place;
};

export default function Map({ initialCenter }: MapProps) {
  const [zoom, setZoom] = useState(13);

  const {
    data: regions,
    loading,
    onBoundsChange,
  } = useViewportData<Region>({
    fetcherAction: fetchRegions,
    zoom,
    debounceMs: 250,
    prefetchMargin: 0.2,
    cacheTTL: 60_000,
    cacheSize: 50,
  });

  const regionStyle = {
    color: "#3388ff",
    weight: 2,
    opacity: 1,
    fillColor: "#3388ff",
    fillOpacity: 0.2,
  };

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      {loading && (
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 1000,
            background: "white",
            padding: "6px 10px",
            borderRadius: 4,
            boxShadow: "0 0 6px rgba(0,0,0,0.3)",
          }}
        >
          Carregando regiões…
        </div>
      )}

      <MapContainer
        center={initialCenter.position}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <OpenStreetMapLayer />

        <MapEventsHandler
          onBoundsChange={onBoundsChange}
          onZoomChange={setZoom}
        />

        <Marker position={initialCenter.position}>
          <Popup>{initialCenter.name}</Popup>
        </Marker>

        {regions.map((region) => (
          <GeoJSON key={region.id} data={region.geometry} style={regionStyle}>
            <Popup>
              <strong>{region.name}</strong>
            </Popup>
          </GeoJSON>
        ))}
      </MapContainer>
    </div>
  );
}

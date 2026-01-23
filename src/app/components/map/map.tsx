"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { MapContainer } from "react-leaflet/MapContainer";
import { Marker, Popup, GeoJSON } from "react-leaflet";

import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import MapEventsHandler from "../mapEventsHandler";

import { useViewportData } from "./useViewportData";
import { regionsFetcher } from "./regionsFetcher";

import { Place } from "@/app/types/place";

// fix do ícone do Leaflet (bug clássico)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

type MapProps = {
  initialCenter: Place;
};

const regionStyle = {
  color: "#3388ff",
  weight: 2,
  opacity: 1,
  fillColor: "#3388ff",
  fillOpacity: 0.2,
};

export default function Map({ initialCenter }: MapProps) {
  // Adapter genérico + strategy de regiões
  const {
    data: regions,
    loading,
    error,
    fetchInBounds,
  } = useViewportData(regionsFetcher);

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      {/* Loading */}
      {loading && (
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 1000,
            background: "white",
            padding: "5px 10px",
            borderRadius: "4px",
            boxShadow: "0 0 5px rgba(0,0,0,0.3)",
            fontSize: "12px",
          }}
        >
          Carregando regiões...
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 1000,
            background: "#fee",
            color: "#900",
            padding: "5px 10px",
            borderRadius: "4px",
            boxShadow: "0 0 5px rgba(0,0,0,0.3)",
            fontSize: "12px",
          }}
        >
          Erro ao carregar regiões
        </div>
      )}

      <MapContainer
        center={initialCenter.position}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <OpenStreetMapLayer />

        {/* Emite bounds → adapter busca dados */}
        <MapEventsHandler onBoundsChange={fetchInBounds} />

        {/* Marker central */}
        <Marker position={initialCenter.position}>
          <Popup>{initialCenter.name}</Popup>
        </Marker>

        {/* Polígonos */}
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

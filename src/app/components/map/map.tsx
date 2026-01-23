"use client";

import L from "leaflet";
import { MapContainer } from "react-leaflet/MapContainer";
import { Marker, Popup, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import MapEventsHandler from "../mapEventsHandler";
import { useRegionsInBounds } from "../useRegionsInBounds";

import { Place } from "@/app/types/place";

// fix do ícone do Leaflet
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
  const { regions, loading, fetchRegions } = useRegionsInBounds();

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
            padding: "5px 10px",
            borderRadius: "4px",
            boxShadow: "0 0 5px rgba(0,0,0,0.3)",
          }}
        >
          Carregando regiões...
        </div>
      )}

      <MapContainer
        center={initialCenter.position}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <OpenStreetMapLayer />

        <MapEventsHandler onBoundsChange={fetchRegions} />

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

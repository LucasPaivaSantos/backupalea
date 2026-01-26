"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  GeoJSON,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import { Place } from "@/app/types/place";
import { createRegionFormData, Region } from "@/app/types/region";
import { BBox } from "@/app/types/viewportTypes";

import { getRegionsInBounds } from "@/app/serverActions/region";
import { createRegion } from "@/app/serverActions/region";
import { useViewportData } from "./hooks/useViewportData";
import { MapToolsDrawer } from "../mapToolsDrawer";
import { MapMode } from "@/app/types/mapMode";
import { MapEventsHandler } from "../mapEventsHandler";

/* =========================
   Fix ícone Leaflet
========================= */

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

/* =========================
   Eventos de desenho
========================= */

function RegionDrawHandler({
  enabled,
  onAddPoint,
}: {
  enabled: boolean;
  onAddPoint: (p: L.LatLng) => void;
}) {
  useMapEvents({
    click: (e) => {
      if (!enabled) return;
      onAddPoint(e.latlng);
    },
  });

  return null;
}

/* =========================
   Fetch adapter
========================= */

const fetchRegions = async (
  bbox: BBox,
  _signal?: AbortSignal,
): Promise<Region[]> => {
  return getRegionsInBounds(bbox);
};

/* =========================
   Componente principal
========================= */

type MapViewProps = {
  initialCenter: Place;
};

export default function MapView({ initialCenter }: MapViewProps) {
  const [mode, setMode] = useState<MapMode>("view");
  const [zoom, setZoom] = useState(13);

  /* ===== Fetch por viewport ===== */

  const {
    data: fetchedRegions,
    loading,
    onBoundsChange,
  } = useViewportData<Region>({
    fetcherAction: fetchRegions,
    zoom,
    debounceMs: 250,
    prefetchMargin: 0.2,
    cacheTTL: 60_000,
    cacheSize: 500,
  });

  /* ===== Cache incremental ===== */

  const [regionsMap, setRegionsMap] = useState<Map<string, Region>>(new Map());

  useEffect(() => {
    if (!fetchedRegions.length) return;

    setRegionsMap((prev) => {
      const next = new Map(prev);
      fetchedRegions.forEach((r) => next.set(r.id, r));
      return next;
    });
  }, [fetchedRegions]);

  /* ===== Criação de região ===== */

  const [draftPoints, setDraftPoints] = useState<L.LatLng[]>([]);

  const closedPreview = (points: L.LatLng[]) => {
    if (points.length < 2) return points;
    return [...points, points[0]];
  };

  const handleSaveRegion = async () => {
    if (draftPoints.length < 3) return;

    const geojson = {
      type: "Polygon" as const,
      coordinates: [closedPreview(draftPoints).map((p) => [p.lng, p.lat])],
    };

    const newRegionName = "Nova região";

    try {
      const result = await createRegion(
        createRegionFormData({
          name: newRegionName,
          geometry: JSON.stringify(geojson),
        }),
      );

      if (!result.ok || !result.id) {
        console.error("Error saving:", result.error);
        return;
      }

      const newRegion: Region = {
        id: result.id,
        name: newRegionName,
        geometry: geojson,
      };

      setRegionsMap((prev) => {
        const next = new Map(prev);
        next.set(newRegion.id, newRegion);
        return next;
      });
    } catch (error) {
      console.error(error);
    }

    setDraftPoints([]);
    setMode("view");
  };

  /* ===== Estilo ===== */

  const regionStyle = {
    color: "#2563eb",
    weight: 2,
    fillOpacity: 0.2,
  };

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      {/* Menu de ferramentas */}
      <MapToolsDrawer
        mode={mode}
        onChangeMode={(newMode) => setMode(newMode)}
      />

      {/* Ações de criação */}
      {mode === "create-region" && draftPoints.length >= 3 && (
        <div
          style={{
            position: "absolute",
            bottom: 90,
            right: 20,
            zIndex: 1200,
            display: "flex",
            gap: 8,
          }}
        >
          <button
            onClick={handleSaveRegion}
            style={{
              background: "#16a34a",
              color: "white",
              padding: "8px 12px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            Salvar
          </button>

          <button
            onClick={() => {
              setDraftPoints([]);
              setMode("view");
            }}
            style={{
              background: "#ef4444",
              color: "white",
              padding: "8px 12px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Mapa */}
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

        <RegionDrawHandler
          enabled={mode === "create-region"}
          onAddPoint={(p) => setDraftPoints((prev) => [...prev, p])}
        />

        <Marker position={initialCenter.position}>
          <Popup>{initialCenter.name}</Popup>
        </Marker>

        {/* Preview da região */}

        <Polyline
          positions={closedPreview(draftPoints)}
          pathOptions={{
            color: "#22c55e",
            dashArray: "4 4",
            weight: 2,
          }}
        />

        {/* Regiões persistentes */}
        {[...regionsMap.values()].map((region) => (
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

"use client";

import { useState, useEffect } from "react";
import L from "leaflet";
import { Polyline, useMapEvents, useMap } from "react-leaflet";
import { createRegionFormData, Region } from "@/app/types/region";
import { createRegion } from "@/app/serverActions/region";
import { useMapMode } from "./mapModeContext";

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
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    if (enabled) {
      container.style.cursor = "crosshair";
    } else {
      container.style.cursor = "";
    }

    return () => {
      container.style.cursor = "";
    };
  }, [enabled, map]);

  useMapEvents({
    click: (e) => {
      if (!enabled) return;

      // Verifica se o clique foi em um elemento da UI (botões, etc)
      const target = e.originalEvent.target as HTMLElement;
      if (target.tagName === "BUTTON" || target.closest("button")) {
        return;
      }

      onAddPoint(e.latlng);
    },
  });

  return null;
}

/* =========================
   Componente principal
========================= */

type CreateRegionModeProps = {
  onRegionCreated: (region: Region) => void;
};

export function CreateRegionMode({ onRegionCreated }: CreateRegionModeProps) {
  const { mode, setMode } = useMapMode();
  const [draftPoints, setDraftPoints] = useState<L.LatLng[]>([]);

  const isActive = mode === "create-region";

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

      onRegionCreated(newRegion);
    } catch (error) {
      console.error(error);
    }

    setDraftPoints([]);
    setMode("view");
  };

  const handleCancel = () => {
    setDraftPoints([]);
    setMode("view");
  };

  return (
    <>
      {/* Handler de cliques no mapa */}
      <RegionDrawHandler
        enabled={isActive}
        onAddPoint={(p) => setDraftPoints((prev) => [...prev, p])}
      />

      {/* Preview da região em criação */}
      {isActive && draftPoints.length > 0 && (
        <Polyline
          positions={closedPreview(draftPoints)}
          pathOptions={{
            color: "#22c55e",
            dashArray: "4 4",
            weight: 2,
          }}
        />
      )}

      {/* Botões de ação */}
      {isActive && draftPoints.length >= 3 && (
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
            onClick={handleCancel}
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
    </>
  );
}

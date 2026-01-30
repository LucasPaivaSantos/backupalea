"use client";

import { useState, useEffect } from "react";
import L from "leaflet";
import { Marker, useMapEvents, useMap } from "react-leaflet";
import { createMarkerFormData, Marker as MarkerType } from "@/app/types/marker";
import { createMarker } from "@/app/serverActions/marker";
import { useMapMode } from "./mapModeContext";

function MarkerDrawHandler({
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

      const target = e.originalEvent.target as HTMLElement;
      if (target.tagName === "BUTTON" || target.closest("button")) {
        return;
      }

      onAddPoint(e.latlng);
    },
  });

  return null;
}

type CreateMarkerModeProps = {
  onMarkerCreated: (marker: MarkerType) => void;
};

export function CreateMarkerMode({ onMarkerCreated }: CreateMarkerModeProps) {
  const { mode, setMode } = useMapMode();
  const [draftPosition, setDraftPosition] = useState<L.LatLng | null>(null);

  const isActive = mode === "create-marker";

  const handleSaveMarker = async () => {
    if (!draftPosition) return;

    const geojson = {
      type: "Point" as const,
      coordinates: [draftPosition.lng, draftPosition.lat],
    };

    const newMarkerName = "Novo marcador";

    try {
      const result = await createMarker(
        createMarkerFormData({
          name: newMarkerName,
          geometry: JSON.stringify(geojson),
        }),
      );

      if (!result.ok || !result.id) {
        console.error("Error saving:", result.error);
        return;
      }

      const newMarker: MarkerType = {
        id: result.id,
        name: newMarkerName,
        geometry: geojson,
      };

      onMarkerCreated(newMarker);
    } catch (error) {
      console.error(error);
    }

    setDraftPosition(null);
    setMode("view");
  };

  const handleCancel = () => {
    setDraftPosition(null);
    setMode("view");
  };

  return (
    <>
      <MarkerDrawHandler
        enabled={isActive}
        onAddPoint={(p) => setDraftPosition(p)}
      />

      {isActive && draftPosition && (
        <Marker position={draftPosition} opacity={0.6} />
      )}

      {isActive && draftPosition && (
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
            onClick={handleSaveMarker}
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

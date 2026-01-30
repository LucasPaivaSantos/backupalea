"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import { Place } from "@/app/types/place";
import { Region } from "@/app/types/region";
import { Marker as MarkerType } from "@/app/types/marker";
import { BBox } from "@/app/types/viewportTypes";

import { getRegionsInBounds } from "@/app/serverActions/region";
import { getMarkersInBounds } from "@/app/serverActions/marker";
import { useViewportData } from "./hooks/useViewportData";
import { MapToolsDrawer } from "../mapToolsDrawer";
import { MapEventsHandler } from "../mapEventsHandler";
import { useMapMode } from "../mapModeContext";
import { CreateRegionMode } from "../createRegionMode";
import { CreateMarkerMode } from "../createMarkerMode";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const fetchRegions = async (
  bbox: BBox,
  _signal?: AbortSignal,
): Promise<Region[]> => {
  return getRegionsInBounds(bbox);
};

const fetchMarkers = async (
  bbox: BBox,
  _signal?: AbortSignal,
): Promise<MarkerType[]> => {
  return getMarkersInBounds(bbox);
};

type MapViewProps = {
  initialCenter: Place;
};

export default function MapView({ initialCenter }: MapViewProps) {
  const { isMoving } = useMapMode();
  const [zoom, setZoom] = useState(13);

  const { data: fetchedRegions, onBoundsChange: onRegionBoundsChange } =
    useViewportData<Region>({
      fetcherAction: fetchRegions,
      zoom,
      debounceMs: 250,
      prefetchMargin: 0.2,
      cacheTTL: 60_000,
      cacheSize: 100,
    });

  const { data: fetchedMarkers, onBoundsChange: onMarkerBoundsChange } =
    useViewportData<MarkerType>({
      fetcherAction: fetchMarkers,
      zoom,
      debounceMs: 250,
      prefetchMargin: 0.2,
      cacheTTL: 60_000,
      cacheSize: 100,
    });

  const [regionsMap, setRegionsMap] = useState<Map<string, Region>>(new Map());
  const [markersMap, setMarkersMap] = useState<Map<string, MarkerType>>(
    new Map(),
  );

  useEffect(() => {
    if (fetchedRegions.length) {
      setRegionsMap((prev) => {
        const next = new Map(prev);
        fetchedRegions.forEach((r) => next.set(r.id, r));
        return next;
      });
    }

    if (fetchedMarkers.length) {
      setMarkersMap((prev) => {
        const next = new Map(prev);
        fetchedMarkers.forEach((m) => next.set(m.id, m));
        return next;
      });
    }
  }, [fetchedRegions, fetchedMarkers]);

  const handleRegionCreated = (newRegion: Region) => {
    setRegionsMap((prev) => {
      const next = new Map(prev);
      next.set(newRegion.id, newRegion);
      return next;
    });
  };

  const handleMarkerCreated = (newMarker: MarkerType) => {
    setMarkersMap((prev) => {
      const next = new Map(prev);
      next.set(newMarker.id, newMarker);
      return next;
    });
  };

  const handleBoundsChange = (bounds: L.LatLngBounds) => {
    onRegionBoundsChange(bounds);
    onMarkerBoundsChange(bounds);
  };

  const regionStyle = {
    color: "#2563eb",
    weight: 2,
    fillOpacity: 0.2,
  };

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      <MapToolsDrawer />

      {isMoving && (
        <div
          style={{
            position: "absolute",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1400,
            background: "rgba(0,0,0,0.75)",
            color: "white",
            padding: "6px 14px",
            borderRadius: 999,
            fontSize: 13,
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          Movendo mapa…
        </div>
      )}

      <MapContainer
        center={initialCenter.position}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <OpenStreetMapLayer />

        <MapEventsHandler
          onBoundsChange={handleBoundsChange}
          onZoomChange={setZoom}
        />

        <CreateRegionMode onRegionCreated={handleRegionCreated} />
        <CreateMarkerMode onMarkerCreated={handleMarkerCreated} />

        <Marker position={initialCenter.position}>
          <Popup>{initialCenter.name}</Popup>
        </Marker>

        {[...regionsMap.values()].map((region) => (
          <GeoJSON key={region.id} data={region.geometry} style={regionStyle}>
            <Popup>
              <strong>{region.name}</strong>
            </Popup>
          </GeoJSON>
        ))}

        {[...markersMap.values()].map((marker) => (
          <Marker
            key={marker.id}
            position={[
              marker.geometry.coordinates[1],
              marker.geometry.coordinates[0],
            ]}
          >
            <Popup>
              <strong>{marker.name}</strong>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

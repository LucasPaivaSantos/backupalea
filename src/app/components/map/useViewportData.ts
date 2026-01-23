"use client";

import { useCallback, useState } from "react";
import L from "leaflet";
import { BBox, ViewportFetcher } from "@/app/types/viewportTypes";

function boundsToBBox(bounds: L.LatLngBounds): BBox {
  return {
    minLat: bounds.getSouth(),
    minLng: bounds.getWest(),
    maxLat: bounds.getNorth(),
    maxLng: bounds.getEast(),
  };
}

export function useViewportData<T>(fetcher: ViewportFetcher<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const fetchInBounds = useCallback(
    async (bounds: L.LatLngBounds) => {
      setLoading(true);
      setError(null);

      const bbox = boundsToBBox(bounds);

      try {
        const result = await fetcher(bbox);
        setData(result);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [fetcher]
  );

  return {
    data,
    loading,
    error,
    fetchInBounds,
  };
}

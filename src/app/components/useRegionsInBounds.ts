"use client";

import {
  //  useCallback,
   useState } from "react";
import L from "leaflet";
import { Region } from "@/app/types/region";
import { getRegionsInBounds } from "@/app/serverActions/region";

type BBox = {
  minLat: number;
  minLng: number;
  maxLat: number;
  maxLng: number;
};

export function useRegionsInBounds() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);

  // const fetchRegions = useCallback(async (bounds: L.LatLngBounds) => {
  const fetchRegions = async (bounds: L.LatLngBounds) => {
    setLoading(true);

    const bbox: BBox = {
      minLat: bounds.getSouth(),
      minLng: bounds.getWest(),
      maxLat: bounds.getNorth(),
      maxLng: bounds.getEast(),
    };

    try {
      const data = await getRegionsInBounds(bbox);
      setRegions(data);
    } finally {
      setLoading(false);
    }
  };
  // }, []);

  return {
    regions,
    loading,
    fetchRegions,
  };
}

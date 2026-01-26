"use client";

import { BBox } from "@/app/types/viewportTypes";
import L from "leaflet";
import { useCallback, useEffect, useRef, useState } from "react";

/* =========================
   Tipos básicos
========================= */


export type ViewportFetcher<T> = (
  bbox: BBox,
  signal?: AbortSignal
) => Promise<T[]>;

/* =========================
   Cache espacial (LRU + TTL)
========================= */

type CacheEntry<T> = {
  data: T[];
  expiresAt: number;
};

class LRUCache<T> {
  private maxSize: number;
  private ttl: number;
  private map = new Map<string, CacheEntry<T>>();

  constructor(maxSize: number, ttlMs: number) {
    this.maxSize = maxSize;
    this.ttl = ttlMs;
  }

  get(key: string): T[] | null {
    const entry = this.map.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return null;
    }

    // move para o fim (LRU)
    this.map.delete(key);
    this.map.set(key, entry);

    return entry.data;
  }

  set(key: string, data: T[]) {
    if (this.map.has(key)) {
      this.map.delete(key);
    }

    this.map.set(key, {
      data,
      expiresAt: Date.now() + this.ttl,
    });

    if (this.map.size > this.maxSize) {
      const firstKey = this.map.keys().next().value;
      if (firstKey !== undefined) {
        this.map.delete(firstKey);
      }
    }
  }
}

/* =========================
   Utilidades espaciais
========================= */

const boundsToBBox = (bounds: L.LatLngBounds): BBox => ({
  minLat: bounds.getSouth(),
  minLng: bounds.getWest(),
  maxLat: bounds.getNorth(),
  maxLng: bounds.getEast(),
});

const expandBBox = (bbox: BBox, factor: number): BBox => {
  const latDelta = (bbox.maxLat - bbox.minLat) * factor;
  const lngDelta = (bbox.maxLng - bbox.minLng) * factor;

  return {
    minLat: bbox.minLat - latDelta,
    minLng: bbox.minLng - lngDelta,
    maxLat: bbox.maxLat + latDelta,
    maxLng: bbox.maxLng + lngDelta,
  };
};

const gridSizeByZoom = (zoom: number) => {
  // valores práticos, ajustáveis
  if (zoom >= 15) return 0.01;
  if (zoom >= 12) return 0.05;
  if (zoom >= 10) return 0.1;
  return 0.25;
};

const gridKeyFromBBox = (bbox: BBox, zoom: number) => {
  const size = gridSizeByZoom(zoom);

  const snap = (v: number) => Math.floor(v / size) * size;

  return [
    snap(bbox.minLat),
    snap(bbox.minLng),
    snap(bbox.maxLat),
    snap(bbox.maxLng),
    zoom,
  ].join(":");
};

/* =========================
   Hook principal
========================= */

type UseViewportDataOptions = {
  fetcherAction: ViewportFetcher<any>;
  zoom: number;
  debounceMs?: number;
  prefetchMargin?: number;
  cacheTTL?: number;
  cacheSize?: number;
};

export function useViewportData<T>({
  fetcherAction,
  zoom,
  debounceMs = 250,
  prefetchMargin = 0.2,
  cacheTTL = 60_000,
  cacheSize = 50,
}: UseViewportDataOptions) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);

  const cacheRef = useRef(new LRUCache<T>(cacheSize, cacheTTL));
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const onBoundsChange = useCallback(
    (bounds: L.LatLngBounds) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(async () => {
        const bbox = boundsToBBox(bounds);
        const expandedBBox = expandBBox(bbox, prefetchMargin);
        const cacheKey = gridKeyFromBBox(expandedBBox, zoom);

        const cached = cacheRef.current.get(cacheKey);
        if (cached) {
          setData(cached);
          return;
        }

        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);

        try {
          if (zoom > 10){
            const result = await fetcherAction(expandedBBox, controller.signal);
            cacheRef.current.set(cacheKey, result);
            setData(result);
          }
        } catch (err: any) {
          if (err.name !== "AbortError") {
            console.error("Erro no fetch de viewport:", err);
          }
        } finally {
          setLoading(false);
        }
      }, debounceMs);
    },
    [fetcherAction, zoom, debounceMs, prefetchMargin]
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return {
    data,
    loading,
    onBoundsChange,
  };
}

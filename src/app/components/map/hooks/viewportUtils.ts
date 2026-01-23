import { BBox } from "@/app/types/viewportTypes";

/**
 * Grid dinâmico baseado no zoom
 */
export function gridSizeFromZoom(zoom: number): number {
  if (zoom <= 8) return 1.0;
  if (zoom <= 11) return 0.2;
  if (zoom <= 14) return 0.05;
  return 0.01;
}

/**
 * Cria chave de grid estável
 */
export function bboxToGridKey(bbox: BBox, gridSize: number): string {
  const minLat = Math.floor(bbox.minLat / gridSize) * gridSize;
  const minLng = Math.floor(bbox.minLng / gridSize) * gridSize;
  const maxLat = Math.floor(bbox.maxLat / gridSize) * gridSize;
  const maxLng = Math.floor(bbox.maxLng / gridSize) * gridSize;

  return `${minLat}:${minLng}:${maxLat}:${maxLng}`;
}

/**
 * LRU helper
 */
export function touchLRU<T>(
  cache: Map<string, T>,
  key: string,
  maxEntries: number
) {
  const value = cache.get(key);
  if (!value) return;

  cache.delete(key);
  cache.set(key, value);

  if (cache.size > maxEntries) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
}

export type BBox = {
  minLat: number;
  minLng: number;
  maxLat: number;
  maxLng: number;
};

export type ViewportFetcher<T> = (bbox: BBox) => Promise<T[]>;

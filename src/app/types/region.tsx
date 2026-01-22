// prisma could not generate GeoJSON types, so we define our own here
export type Region = {
  id: string;
  name: string;
  // A geometria virá como um objeto GeoJSON padrão
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][]; // [longitude, latitude]
  };
};

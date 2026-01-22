"use server";

import { prisma } from "@/lib/prisma"; 
import { Region } from "../types/region";

type BBoxKey = "minLat" | "minLng" | "maxLat" | "maxLng";
type BBox = Record<BBoxKey, number>;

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


export async function getRegionsInBounds(bounds: BBox): Promise<Region[]> {
  const expandedBounds = expandBBox(bounds, 0.2);
  const { minLat, minLng, maxLat, maxLng } = expandedBounds;

  try {
    // ST_MakeEnvelope cria um retângulo imaginário com as coordenadas da tela.
    // A ordem dos parâmetros é: (xmin, ymin, xmax, ymax, srid) -> (lng, lat, lng, lat, 4326)
    // ST_Intersects retorna true se a região tocar esse retângulo.
    
    const regions = await prisma.$queryRaw<any[]>`
      SELECT 
        id, 
        name, 
        ST_AsGeoJSON(geometry)::json as geometry 
      FROM region
      WHERE ST_Intersects(
        geometry,
        ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)
      )
    `;

    return regions;
  } catch (error) {
    console.error("Erro ao buscar regiões no bounding box:", error);
    return [];
  }
}

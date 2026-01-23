"use server";

import { prisma } from "@/lib/prisma";
import { Region } from "../types/region";
import { BBox } from "@/app/types/viewportTypes";

export async function getRegionsInBounds(bounds: BBox): Promise<Region[]> {
  const { minLat, minLng, maxLat, maxLng } = bounds;

  try {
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
    console.error("Erro ao buscar regiões:", error);
    return [];
  }
}

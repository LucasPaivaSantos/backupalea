"use server";

import { prisma } from "@/lib/prisma";
import { Marker } from "@/app/types/marker";
import { BBox } from "@/app/types/viewportTypes";

export async function getMarkersInBounds(
  bounds: BBox
): Promise<Marker[]> {
  const { minLat, minLng, maxLat, maxLng } = bounds;

  try {
    const markers = await prisma.$queryRaw<any[]>`
      SELECT
        id,
        name,
        ST_AsGeoJSON(geometry)::json AS geometry
      FROM marker
      WHERE ST_Intersects(
        geometry,
        ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)
      )
    `;

    return markers;
  } catch (error) {
    console.error("Erro ao buscar markers:", error);
    return [];
  }
}

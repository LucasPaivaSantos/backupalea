"use server";

import { prisma } from "@/lib/prisma";
import { Marker } from "@/app/types/marker";
import { BBox } from "@/app/types/viewportTypes";
import { createMarkerSchema } from "@/lib/zod";
import z from "zod";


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

export async function createMarker(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const parsed = createMarkerSchema.safeParse(rawData);
  
  if (!parsed.success) {
    return {
      ok: false,
      error: z.treeifyError(parsed.error)
    };
  }
  
  const { name, geometry } = parsed.data; // geometry is GeoJSON.Point here
  
  try {
    const result = await prisma.$queryRaw<{ id: string }[]>`
      INSERT INTO marker (id, name, geometry, created_at, updated_at)
      VALUES (
        gen_random_uuid()::text,
        ${name},
        ST_SetSRID(
          ST_GeomFromGeoJSON(${JSON.stringify(geometry)}::jsonb),
          4326
        ),
        NOW(),
        NOW()
      )
      RETURNING id
    `;
    
    return {
      ok: true,
      id: result[0].id,
    };
  } catch (error) {
    console.error("Erro ao criar marcador:", error);
    return {
      ok: false,
      error: "Erro interno ao salvar marcador",
    };
  }
}
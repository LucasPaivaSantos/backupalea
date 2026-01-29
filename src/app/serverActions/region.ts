"use server";

import { prisma } from "@/lib/prisma";
import { Region } from "../types/region";
import { BBox } from "@/app/types/viewportTypes";
import { createRegionSchema } from "@/lib/zod";
import z from "zod";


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


/**
 * Cria uma região a partir de um GeoJSON Polygon
 */

export async function createRegion(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const parsed = createRegionSchema.safeParse(rawData);
  
  if (!parsed.success) {
    return {
      ok: false,
      error: z.treeifyError(parsed.error)
    };
  }
  
  const { name, geometry } = parsed.data; // geometry is GeoJSON.Polygon here

  try {
    const result = await prisma.$queryRaw<{ id: string }[]>`
      INSERT INTO region (id, name, geometry, created_at, updated_at)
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
    console.error("Erro ao criar região:", error);
    return {
      ok: false,
      error: "Erro interno ao salvar região",
    };
  }
}

import { z } from "zod";

const geoJsonPolygonSchema = z.object({
  type: z.literal("Polygon"),
  coordinates: z.array(
    z.array(
      z.tuple([z.number(), z.number()]) // [lng, lat]
    ).min(4) // minimum 4 points for a closed polygon
  ).min(1)
});

export const createRegionSchema = z.object({
  name: z.string().min(1).max(255), // add max length too
  geometry: z.string().transform((v, ctx) => {
    try {
      const parsed = JSON.parse(v);
      return geoJsonPolygonSchema.parse(parsed);
    } catch (e) {
      ctx.addIssue({
        code: "custom",
        message: "Invalid GeoJSON Polygon format"
      });
      return z.NEVER;
    }
  })
});

const geoJsonPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([z.number(), z.number()]) // [lng, lat]
});

export const createMarkerSchema = z.object({
  name: z.string().min(1).max(255),
  geometry: z.string().transform((v, ctx) => {
    try {
      const parsed = JSON.parse(v);
      return geoJsonPointSchema.parse(parsed);
    } catch (e) {
      ctx.addIssue({
        code: "custom",
        message: "Invalid GeoJSON Point format"
      });
      return z.NEVER;
    }
  })
});
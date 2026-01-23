// fetchers/regionsFetcher.ts
import { getRegionsInBounds } from "@/app/serverActions/region";
import { Region } from "@/app/types/region";
import { ViewportFetcher } from "@/app/types/viewportTypes";

export const regionsFetcher: ViewportFetcher<Region> = async (bbox) => {
  return getRegionsInBounds(bbox);
};


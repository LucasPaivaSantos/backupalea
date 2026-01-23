import { ViewportFetcher } from "@/app/types/viewportTypes";
import { Region } from "@/app/types/region";
import { getRegionsInBounds } from "@/app/serverActions/region";

export const regionsFetcher: ViewportFetcher<Region> = async (bbox) => {
  return getRegionsInBounds(bbox);
};

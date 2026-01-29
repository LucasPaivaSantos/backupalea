// tipo de domínio
export type Region = {
  id: string;
  name: string;
  geometry: GeoJSON.Polygon;
};

// tipo de transporte (FormData)
export type CreateRegionDTO = {
  name: string;
  geometry: string; // JSON string
};

export const createRegionFormData = (dto: CreateRegionDTO): FormData => {
  const formData = new FormData();
  formData.append("name", dto.name);
  formData.append("geometry", dto.geometry);
  return formData;
};

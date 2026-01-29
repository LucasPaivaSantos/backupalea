export type Marker = {
  id: string;
  name: string;
  geometry: GeoJSON.Point;
};

// tipo de transporte (FormData)
export type CreateMarkerDTO = {
  name: string;
  geometry: string; // JSON string
};

export const createMarkerFormData = (dto: CreateMarkerDTO): FormData => {
  const formData = new FormData();
  formData.append("name", dto.name);
  formData.append("geometry", dto.geometry);
  return formData;
};
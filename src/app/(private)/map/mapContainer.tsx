import { MapLoader } from "@/app/components/map/mapLoader";

export default function MapContainer() {
  return (
    <div style={{ width: "800px", height: "800px" }}>
      <MapLoader centerOnUser={true} />
    </div>
  );
}

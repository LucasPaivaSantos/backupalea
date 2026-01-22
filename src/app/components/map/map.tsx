// "use client";

import L from "leaflet";
import { MapContainer } from "react-leaflet/MapContainer";
import "leaflet/dist/leaflet.css";
import { OpenStreetMapLayer } from "./tileLayers/openStreetMapLayer";
import { Place } from "@/app/types/place";
import { Popup } from "react-leaflet/Popup";
import { Marker } from "react-leaflet/Marker";
import { useEffect, useState } from "react";
import { GeoJSON } from "react-leaflet/GeoJSON";
import { getRegionsInBounds } from "@/app/serverActions/region";
import { Region } from "@/app/types/region";
import { useMapEvents } from "react-leaflet/hooks";

// a piece of code I found on the internet to fix the broke marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const fetchRegionsAction = async (_prevState: any, bbox: any) => {
  return await getRegionsInBounds(bbox);
};

const MapEventsHandler = ({
  onBoundsChange,
}: {
  onBoundsChange: (bounds: L.LatLngBounds) => void;
}) => {
  const map = useMapEvents({
    // 'moveend' dispara apenas quando o usuário solta o mapa (evita spam de requests)
    moveend: () => {
      onBoundsChange(map.getBounds());
    },
    // Opcional: carregar também ao terminar o zoom
    zoomend: () => {
      onBoundsChange(map.getBounds());
    },
  });

  //dispara o evento uma vez quando o componente é montado
  useEffect(() => {
    onBoundsChange(map.getBounds());
  }, []);

  return null;
};

type MapProps = {
  initialCenter: Place;
};

const Map = ({ initialCenter }: MapProps) => {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);

  let aborted = false;
  // Função que chama o Server Action
  // const handleBoundsChange = useCallback(async (bounds: L.LatLngBounds) => {
  const handleBoundsChange = async (bounds: L.LatLngBounds) => {
    setLoading(true);

    // Extrai as coordenadas da bounding box do Leaflet
    const bbox = {
      minLat: bounds.getSouth(),
      minLng: bounds.getWest(),
      maxLat: bounds.getNorth(),
      maxLng: bounds.getEast(),
    };

    const data = await getRegionsInBounds(bbox);
    if (!aborted) {
      setRegions(data);
      setLoading(false);
    }

    return () => {
      aborted = true;
    };
  };
  // }, []);

  const regionStyle = {
    color: "#3388ff", // Cor da borda
    weight: 2,
    opacity: 1,
    fillColor: "#3388ff", // Cor do preenchimento
    fillOpacity: 0.2,
  };

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      {/* Indicador visual de carregamento (opcional) */}
      {loading && (
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 1000,
            background: "white",
            padding: "5px 10px",
            borderRadius: "4px",
            boxShadow: "0 0 5px rgba(0,0,0,0.3)",
          }}
        >
          Carregando regiões...
        </div>
      )}
      <MapContainer
        center={initialCenter.position}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <OpenStreetMapLayer />

        {/* Manipulador de Eventos */}
        <MapEventsHandler onBoundsChange={handleBoundsChange} />

        <Marker position={initialCenter.position}>
          <Popup>{initialCenter.name}</Popup>
        </Marker>

        {regions.map((region) => (
          <GeoJSON key={region.id} data={region.geometry} style={regionStyle}>
            <Popup>
              <strong>{region.name}</strong>
            </Popup>
          </GeoJSON>
        ))}
      </MapContainer>
    </div>
  );
};

export default Map;

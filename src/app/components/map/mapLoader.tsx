"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Place } from "@/app/types/place";
import { MapModeProvider } from "../mapModeContext";

/*
this component loads the map dynamically
the map must have a center, which can be the user's location or a predefined point
*/

const MapView = dynamic(() => import("./mapView"), {
  ssr: false, //turn off server side rendering
  loading: () => <p>Carregando mapa...</p>, // we should show some animation here
});

type MapLoaderProps = {
  centerOnUser?: boolean;
  initialCenter?: Place;
};

export function MapLoader({
  centerOnUser = false,
  initialCenter,
}: MapLoaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [center, setCenter] = useState<Place | null>(
    centerOnUser ? null : (initialCenter ?? null),
  );

  useEffect(() => {
    if (!centerOnUser) return; //abort if we don't need to center on user

    //for browsers that don't support geolocation
    if (!navigator.geolocation) {
      setError("Geolocalização não suportada");
      return;
    }

    //success callback
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter({
          position: [position.coords.latitude, position.coords.longitude],
          name: "User Location",
        });
      },
      //failure callback
      () => {
        setError("Não foi possível obter a localização do usuário");
      },
    );
  }, [centerOnUser]);

  return (
    <MapModeProvider>
      {error && <p>{error}</p>}
      {!error && !center && <p>Definindo centro do mapa...</p>}
      {center && <MapView initialCenter={center} />}
    </MapModeProvider>
  );
}

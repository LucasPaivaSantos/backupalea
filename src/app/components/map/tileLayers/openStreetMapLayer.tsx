import { TileLayer } from "react-leaflet/TileLayer";

/*
url is the URL template for the tile images
attribution is used to give credit to the map data providers
*/

export const OpenStreetMapLayer = () => {
  return (
    <TileLayer
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    />
  );
};

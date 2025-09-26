"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "@/app/leaflet.css";

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
});
const Circle = dynamic(() => import("react-leaflet").then((m) => m.Circle), {
  ssr: false,
});
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});

type Props = {
  lat: number;
  lng: number;
  label: string;
  confidence: number;
  enableUserGuess?: boolean;
  userGuess?: { lat: number; lng: number } | null;
  onUserGuess?: (lat: number, lng: number) => void;
};

function ClickCatcher({
  onPick,
}: {
  onPick?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function GeoMap({
  lat,
  lng,
  label,
  confidence,
  enableUserGuess,
  userGuess,
  onUserGuess,
}: Props) {
  const radiusMeters = Math.max(500, Math.round((1 - confidence) * 1200000));

  useEffect(() => {
    (async () => {
      const L = await import("leaflet");
      const defaultProto = L.Icon.Default.prototype as unknown as {
        _getIconUrl?: unknown;
      };
      delete defaultProto._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "/marker-icon-2x.png",
        iconUrl: "/marker-icon.png",
        shadowUrl: "/marker-shadow.png",
      });
    })();
  }, []);

  return (
    <MapContainer center={[lat, lng]} zoom={5} scrollWheelZoom>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]}>
        <Popup>
          <b>{label}</b>
          <br />
          AI confidence: {(confidence * 100).toFixed(0)}%
        </Popup>
      </Marker>
      <Circle center={[lat, lng]} radius={radiusMeters} />
      {userGuess && (
        <Marker position={[userGuess.lat, userGuess.lng]}>
          <Popup>
            <b>Your guess</b>
          </Popup>
        </Marker>
      )}
      {enableUserGuess && <ClickCatcher onPick={onUserGuess} />}
    </MapContainer>
  );
}

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";

// Fix Leaflet's default icon path issues
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const truckIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapProps {
  pickup?: [number, number];
  drop?: [number, number];
  current?: [number, number];
  height?: string;
}

export default function Map({ pickup, drop, current, height = "400px" }: MapProps) {
  const [center, setCenter] = useState<[number, number]>([20.5937, 78.9629]); // Default to India center
  const [zoom, setZoom] = useState(5);

  useEffect(() => {
    if (pickup) {
      setCenter(pickup);
      setZoom(12);
    } else if (current) {
      setCenter(current);
      setZoom(14);
    }
  }, [pickup, current]);

  const bounds = L.latLngBounds([]);
  if (pickup) bounds.extend(pickup);
  if (drop) bounds.extend(drop);
  if (current) bounds.extend(current);

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg border border-border relative z-0" style={{ height }}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={{ height: "100%", width: "100%" }}
        {...(bounds.isValid() ? { bounds, boundsOptions: { padding: [50, 50] } } : {})}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {pickup && (
          <Marker position={pickup}>
            <Popup>Pickup Location</Popup>
          </Marker>
        )}
        
        {drop && (
          <Marker position={drop}>
            <Popup>Drop Location</Popup>
          </Marker>
        )}

        {current && (
          <Marker position={current} icon={truckIcon}>
            <Popup>Truck Current Location</Popup>
          </Marker>
        )}

        {pickup && drop && (
          <Polyline 
            positions={[pickup, current || pickup, drop]} 
            color="#d4af37" 
            weight={4} 
            opacity={0.7}
            dashArray="10, 10" 
          />
        )}
      </MapContainer>
    </div>
  );
}

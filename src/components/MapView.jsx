// frontend/src/components/MapView.jsx
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { HiOutlineLocationMarker, HiOutlineExternalLink } from 'react-icons/hi';

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom property marker
const propertyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Auto open popup
const AutoOpenPopup = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(position, 16);
  }, [position, map]);
  return null;
};

const MapView = ({ latitude, longitude, name, address }) => {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (isNaN(lat) || isNaN(lng)) return null;

  const position = [lat, lng];

  const openInGoogleMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      '_blank'
    );
  };

  const openDirections = () => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      '_blank'
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[var(--color-text)]">
          📍 Location on Map
        </h3>
        <div className="flex gap-2">
          <button
            onClick={openDirections}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 text-xs font-medium hover:bg-green-500/20 transition-colors"
          >
            <HiOutlineLocationMarker className="w-3.5 h-3.5" />
            Directions
          </button>
          <button
            onClick={openInGoogleMaps}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-medium hover:bg-blue-500/20 transition-colors"
          >
            <HiOutlineExternalLink className="w-3.5 h-3.5" />
            Open in Maps
          </button>
        </div>
      </div>

      <div
        className="rounded-2xl overflow-hidden border border-white/10 shadow-lg"
        style={{ height: '350px' }}
      >
        <MapContainer
          center={position}
          zoom={16}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
          dragging={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <AutoOpenPopup position={position} />

          <Marker position={position} icon={propertyIcon}>
            <Popup>
              <div className="text-center p-1" style={{ minWidth: '180px' }}>
                <p className="font-bold text-gray-800 text-sm mb-1">{name}</p>
                {address && (
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{address}</p>
                )}
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={openDirections}
                    className="px-2 py-1 bg-green-500 text-white text-xs rounded-md hover:bg-green-600"
                  >
                    Directions
                  </button>
                  <button
                    onClick={openInGoogleMaps}
                    className="px-2 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600"
                  >
                    Google Maps
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      {/* Address & Coordinates */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
        <HiOutlineLocationMarker className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-[var(--color-text)]">{address}</p>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            {lat.toFixed(6)}, {lng.toFixed(6)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MapView;
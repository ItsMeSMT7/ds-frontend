// frontend/src/components/MapPicker.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import {
  HiOutlineLocationMarker,
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlineX
} from 'react-icons/hi';

// Fix leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom red pin icon for selected location
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Blue icon for search results
const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle map click events
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    }
  });
  return null;
};

// Component to fly to a location
const FlyToLocation = ({ position, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, zoom || 16, { duration: 1.5 });
    }
  }, [position, zoom, map]);
  return null;
};

const MapPicker = ({ latitude, longitude, onLocationSelect, address }) => {
  const [position, setPosition] = useState(
    latitude && longitude ? [parseFloat(latitude), parseFloat(longitude)] : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [locationName, setLocationName] = useState(address || '');
  const [flyTo, setFlyTo] = useState(null);
  const searchTimeoutRef = useRef(null);

  // Default center (India)
  const defaultCenter = [20.5937, 78.9629];
  const defaultZoom = 5;

  // Update position when props change
  useEffect(() => {
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        setPosition([lat, lng]);
        setFlyTo([lat, lng]);
      }
    }
  }, [latitude, longitude]);

  // Handle map click
  const handleMapClick = useCallback(async (latlng) => {
    const { lat, lng } = latlng;
    setPosition([lat, lng]);
    setFlyTo([lat, lng]);

    // Reverse geocode to get address
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      const name = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      setLocationName(name);

      onLocationSelect({
        latitude: lat.toFixed(6),
        longitude: lng.toFixed(6),
        address: name
      });
    } catch (error) {
      setLocationName(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      onLocationSelect({
        latitude: lat.toFixed(6),
        longitude: lng.toFixed(6),
        address: ''
      });
    }

    setShowResults(false);
  }, [onLocationSelect]);

  // Search location using OpenStreetMap Nominatim
  const searchLocation = async (query) => {
    if (!query || query.length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=in`
      );
      const data = await response.json();
      setSearchResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  // Debounced search
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchLocation(value);
    }, 500);
  };

  // Select a search result
  const selectSearchResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    setPosition([lat, lng]);
    setFlyTo([lat, lng]);
    setLocationName(result.display_name);
    setSearchQuery(result.display_name);
    setShowResults(false);

    onLocationSelect({
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
      address: result.display_name
    });
  };

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setPosition([lat, lng]);
        setFlyTo([lat, lng]);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18`
          );
          const data = await response.json();
          setLocationName(data.display_name || '');
          setSearchQuery(data.display_name || '');

          onLocationSelect({
            latitude: lat.toFixed(6),
            longitude: lng.toFixed(6),
            address: data.display_name || ''
          });
        } catch {
          onLocationSelect({
            latitude: lat.toFixed(6),
            longitude: lng.toFixed(6),
            address: ''
          });
        }
      },
      (error) => {
        alert('Unable to get your location. Please allow location access.');
      },
      { enableHighAccuracy: true }
    );
  };

  // Clear pin
  const clearPin = () => {
    setPosition(null);
    setLocationName('');
    setSearchQuery('');
    onLocationSelect({
      latitude: '',
      longitude: '',
      address: ''
    });
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-[var(--color-text)]">
        📍 Pin Property Location on Map
      </label>

      {/* Instructions */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
        <HiOutlineLocationMarker className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-blue-400">
          <p className="font-medium mb-1">How to pin location:</p>
          <ul className="space-y-0.5 text-blue-400/80">
            <li>• Search for the address in the search box</li>
            <li>• Or click directly on the map to drop a pin</li>
            <li>• Or use "My Location" to pin your current location</li>
            <li>• Drag the map to navigate, scroll to zoom</li>
          </ul>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={getCurrentLocation}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-500/10 text-green-500 text-xs font-medium hover:bg-green-500/20 transition-colors border border-green-500/20"
        >
          <HiOutlineLocationMarker className="w-4 h-4" />
          Use My Location
        </motion.button>

        {position && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={clearPin}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500/20 transition-colors border border-red-500/20"
          >
            <HiOutlineX className="w-4 h-4" />
            Clear Pin
          </motion.button>
        )}
      </div>

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-lg" style={{ height: '400px' }}>
        {/* Search Box Overlay */}
        <div className="map-search-box">
          <div className="relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search address, city, landmark..."
              onFocus={() => searchResults.length > 0 && setShowResults(true)}
            />
            {searching && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showResults && searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 bg-[var(--color-surface)] rounded-xl shadow-2xl border border-white/10 overflow-hidden max-h-60 overflow-y-auto"
              style={{ zIndex: 1001 }}
            >
              {searchResults.map((result, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectSearchResult(result)}
                  className="w-full text-left px-4 py-3 hover:bg-blue-500/10 transition-colors border-b border-white/5 last:border-0"
                >
                  <div className="flex items-start gap-2">
                    <HiOutlineLocationMarker className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-[var(--color-text)] line-clamp-1 font-medium">
                        {result.display_name.split(',')[0]}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)] line-clamp-1">
                        {result.display_name}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </div>

        {/* Coordinates Badge */}
        {position && (
          <div className="coord-badge">
            📍 {position[0].toFixed(6)}, {position[1].toFixed(6)}
          </div>
        )}

        {/* Leaflet Map */}
        <MapContainer
          center={position || defaultCenter}
          zoom={position ? 16 : defaultZoom}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
          doubleClickZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Click handler */}
          <MapClickHandler onMapClick={handleMapClick} />

          {/* Fly to location when changed */}
          {flyTo && <FlyToLocation position={flyTo} zoom={16} />}

          {/* Pin marker */}
          {position && (
            <Marker position={position} icon={customIcon}>
              <Popup>
                <div className="text-center" style={{ minWidth: '200px' }}>
                  <p className="font-semibold text-gray-800 text-sm mb-1">
                    📍 Property Location
                  </p>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-3">
                    {locationName || 'Pinned location'}
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    {position[0].toFixed(6)}, {position[1].toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Selected Location Info */}
      {position && locationName && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20"
        >
          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <HiOutlineLocationMarker className="w-4 h-4 text-green-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-green-500 mb-0.5">Pinned Location</p>
            <p className="text-sm text-[var(--color-text)] line-clamp-2">{locationName}</p>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
              Lat: {position[0].toFixed(6)} | Lng: {position[1].toFixed(6)}
            </p>
          </div>
        </motion.div>
      )}

      {/* Hidden inputs for form submission */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1">
            Latitude
          </label>
          <input
            type="text"
            readOnly
            value={position ? position[0].toFixed(6) : ''}
            placeholder="Click on map to set"
            className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] text-sm font-mono cursor-not-allowed opacity-70"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1">
            Longitude
          </label>
          <input
            type="text"
            readOnly
            value={position ? position[1].toFixed(6) : ''}
            placeholder="Click on map to set"
            className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] text-sm font-mono cursor-not-allowed opacity-70"
          />
        </div>
      </div>
    </div>
  );
};

export default MapPicker;
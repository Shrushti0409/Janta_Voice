import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet + React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationPicker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
};

const MapSelector = ({ onLocationSelect }) => {
    const [position, setPosition] = useState(null);

    // Default center (Pune coords roughly representing a starting point)
    const defaultCenter = [18.5204, 73.8567]; 

    const handleSetPosition = (pos) => {
        setPosition(pos);
        onLocationSelect({ lat: pos.lat, lng: pos.lng });
    };

    return (
        <div style={{ marginBottom: '20px' }}>
            <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={false} style={{ height: '250px', width: '100%', borderRadius: '12px', zIndex: 0 }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPicker position={position} setPosition={handleSetPosition} />
            </MapContainer>
            <p className="text-muted mt-2" style={{ fontSize: '0.85rem' }}>Click on the map to accurately pin the issue location.</p>
        </div>
    );
};

export default MapSelector;

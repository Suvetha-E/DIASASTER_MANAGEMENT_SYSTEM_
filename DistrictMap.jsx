import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { db } from "../firebaseConfig";
import { collection, onSnapshot } from "firebase/firestore";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon issues in React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DistrictMap = () => {
  const [assets, setAssets] = useState([]);

  useEffect(() => {
    // Real-time sync of all active responders/users with locations
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Only show users who have GPS coordinates
      setAssets(data.filter(u => u.lat && u.lng));
    });
    return () => unsub();
  }, []);

  return (
    <div className="h-[calc(100vh-100px)] w-full p-6 animate-fade-in">
      <div className="h-full w-full rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl relative">
        <div className="absolute top-6 left-6 z-[1000] bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
          <p className="text-[10px] font-black uppercase text-teal-400 tracking-widest flex items-center gap-2">
            <span className="h-2 w-2 bg-teal-500 rounded-full animate-pulse"></span>
            Live District Feed
          </p>
        </div>

        <MapContainer 
          center={[13.0827, 80.2707]} 
          zoom={12} 
          style={{ height: "100%", width: "100%", background: "#0a0a0c" }}
        >
          {/* Tactical Dark Map Theme */}
          <TileLayer 
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
            className="map-tiles"
          />
          
          {assets.map(asset => (
            <Marker key={asset.id} position={[asset.lat, asset.lng]}>
              <Popup>
                <div className="p-2 bg-slate-900 text-white rounded-lg">
                  <p className="font-bold text-sm">{asset.full_name || "Unknown Asset"}</p>
                  <p className="text-[10px] uppercase text-slate-400">{asset.role}</p>
                  <p className="text-[10px] text-teal-500 mt-1">Status: {asset.status || 'Active'}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

// --- CRITICAL: ADD THIS LINE ---
export default DistrictMap;
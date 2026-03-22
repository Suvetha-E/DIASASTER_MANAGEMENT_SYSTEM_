import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, onSnapshot } from "firebase/firestore";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// TACTICAL ICON LOGIC
const getTacticalIcon = (severity) => {
  const s = severity?.toUpperCase(); // Handles case-sensitivity
  let color = 'blue'; 
  if (s === 'CRITICAL' || s === 'HIGH') color = 'red';
  else if (s === 'MODERATE') color = 'orange';
  else if (s === 'LOW') color = 'green';

  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  });
};

const LiveMap = () => {
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "incidents"), (snap) => {
      setIncidents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-6 h-full w-full">
      <div className="h-[calc(100vh-120px)] w-full rounded-[2.5rem] overflow-hidden border border-white/10 relative shadow-2xl">
        
        {/* MAP OVERLAY HUD */}
        <div className="absolute top-6 left-6 z-[1000] pointer-events-none">
          <div className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
            <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest">Live Tactical Feed</p>
            <p className="text-[9px] text-slate-500 font-bold tracking-tight">{incidents.length} Active Incidents</p>
          </div>
        </div>

        <MapContainer center={[28.6139, 77.2090]} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer 
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
            className="map-tiles-dark" 
          />
          {incidents.map(inc => (
            inc.lat && inc.lng && (
              <Marker key={inc.id} position={[inc.lat, inc.lng]} icon={getTacticalIcon(inc.severity)}>
                <Popup>
                  <div className="p-2 min-w-[150px]">
                    <div className="flex justify-between items-center mb-2 border-b border-gray-100 pb-1">
                       <span className="text-[10px] font-black text-red-600 uppercase italic">{inc.type}</span>
                       <span className="text-[8px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold uppercase">{inc.severity}</span>
                    </div>
                    <p className="text-[10px] text-gray-700 leading-tight mb-2 italic">"{inc.description}"</p>
                    <div className="text-[8px] font-black text-teal-600 uppercase">Status: {inc.status}</div>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default LiveMap;
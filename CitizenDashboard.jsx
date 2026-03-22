import { useEffect, useState } from "react";
import { db, auth } from "../firebaseConfig";
import { collection, query, orderBy, limit, onSnapshot, where } from "firebase/firestore";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { ShieldAlert, Zap, MapPin, Navigation, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Tactical Marker Fix
const safeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const CitizenDashboard = () => {
  const [globalAlerts, setGlobalAlerts] = useState([]); 
  const [myIncidents, setMyIncidents] = useState([]); 
  const [nearestZone, setNearestZone] = useState(null);
  const statusSteps = ["Pending", "Dispatched", "On-Site", "Resolved"];

  const safeZones = [
    { id: 1, name: "Medavakkam Relief Center", type: "Shelter", lat: 12.924, lng: 80.194 },
    { id: 2, name: "Tambaram Govt Hospital", type: "Medical", lat: 12.924, lng: 80.114 },
    { id: 3, name: "Ponmar Safe Shelter", type: "Shelter", lat: 12.873, lng: 80.178 }
  ];

  // Logic: Haversine Distance
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))); 
  };

  const findNearestSafeZone = () => {
    toast.loading("Calculating trajectory...", { id: "geo" });
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      let closest = safeZones.reduce((prev, curr) => {
        const d = getDistance(latitude, longitude, curr.lat, curr.lng);
        return (!prev || d < prev.distance) ? { ...curr, distance: d.toFixed(2) } : prev;
      }, null);
      setNearestZone(closest);
      toast.success(`Nearest Shelter Locked: ${closest.name}`, { id: "geo" });
    }, () => toast.error("Geolocation failed", { id: "geo" }));
  };

  useEffect(() => {
    // Sync Global Alerts
    const qAlerts = query(collection(db, "alerts"), orderBy("timestamp", "desc"), limit(5));
    const unsubAlerts = onSnapshot(qAlerts, (snap) => {
      setGlobalAlerts(snap.docs.map(d => ({id: d.id, ...d.data()})));
    });

    // Sync My Rescue Requests
    const user = auth.currentUser;
    if (user) {
      const qInc = query(
        collection(db, "incidents"), 
        where("reporter_id", "==", user.uid), 
        orderBy("timestamp", "desc")
      );
      const unsubInc = onSnapshot(qInc, (snap) => {
        setMyIncidents(snap.docs.map(d => ({id: d.id, ...d.data()})));
      });
      return () => { unsubAlerts(); unsubInc(); };
    }
    return () => unsubAlerts();
  }, []);

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-fade-in max-w-[1600px] mx-auto">
      
      {/* TOP HUD: EMERGENCY STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* MISSION TRACKER */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#121218] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10"><ShieldAlert size={80} /></div>
             <h3 className="text-[10px] font-black text-teal-500 uppercase mb-6 tracking-[0.3em] italic flex items-center gap-2">
               <Zap size={14} fill="currentColor" /> Active Rescue Signals
             </h3>
             
             <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
               {myIncidents.length > 0 ? myIncidents.map(inc => (
                 <div key={inc.id} className="bg-black/40 p-6 rounded-3xl border border-white/5 border-l-4 border-l-purple-600 transition-all hover:bg-black/60">
                    <div className="flex justify-between items-center mb-4">
                       <p className="text-sm font-bold text-white uppercase tracking-tight">{inc.type}</p>
                       <span className="text-[9px] bg-purple-600/20 text-purple-400 px-3 py-1 rounded-full font-black uppercase ring-1 ring-purple-500/30">
                         {inc.status}
                       </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                       <div 
                         className="bg-purple-500 h-full transition-all duration-1000 shadow-[0_0_10px_#a855f7]" 
                         style={{ width: `${((statusSteps.indexOf(inc.status) + 1) / 4) * 100}%` }}
                       ></div>
                    </div>
                    <div className="flex justify-between items-center mt-3">
                       <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                         <Clock size={10} /> {inc.timestamp?.toDate().toLocaleTimeString()}
                       </p>
                       <p className="text-[9px] text-slate-600 italic">ID: {inc.id.slice(0,8)}</p>
                    </div>
                 </div>
               )) : (
                 <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-[2rem]">
                   <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest italic">All systems clear. No signals sent.</p>
                 </div>
               )}
             </div>
          </div>

          {/* CRISIS UPDATES TAPE */}
          <div className="bg-red-950/10 p-8 rounded-[2.5rem] border border-red-500/20">
            <h3 className="text-red-500 font-black uppercase text-[10px] mb-6 flex items-center gap-2 tracking-[0.2em]">
              <span className="h-2 w-2 bg-red-600 rounded-full animate-ping"></span> Global Hazard Feed
            </h3>
            <div className="space-y-3">
              {globalAlerts.map((alert) => (
                <div key={alert.id} className="bg-black/30 p-5 rounded-2xl border-l-2 border-red-600">
                  <p className="font-black text-white text-[11px] uppercase tracking-wide">{alert.type} • {alert.location}</p>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed italic">"{alert.description}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RADAR MAP SECTION */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#121218] rounded-[3rem] p-8 border border-white/5 shadow-2xl h-full flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-white font-black uppercase text-xs italic tracking-tight">Safe Zone Radar</h3>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-1">Analyzing nearby relief infrastructure</p>
                </div>
                <button 
                  onClick={findNearestSafeZone} 
                  className="bg-teal-600 hover:bg-teal-500 text-[10px] font-black px-8 py-3.5 rounded-2xl transition-all shadow-xl shadow-teal-900/30 flex items-center gap-2 active:scale-95"
                >
                  <Navigation size={14} /> ANALYZE PROXIMITY
                </button>
              </div>

              {nearestZone && (
                <div className="mb-8 bg-teal-500/5 border border-teal-500/20 p-6 rounded-[2rem] flex justify-between items-center animate-slide-up">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-teal-500/20 rounded-2xl flex items-center justify-center text-teal-400">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white tracking-tighter">{nearestZone.name}</p>
                      <p className="text-[10px] text-teal-400/70 font-black uppercase mt-1 tracking-widest">
                        {nearestZone.distance} KM from current coordinates
                      </p>
                    </div>
                  </div>
                  <a 
                    href={`https://www.google.com/maps/dir/?api=1&destination=${nearestZone.lat},${nearestZone.lng}`} 
                    target="_blank" rel="noreferrer" 
                    className="bg-white/5 hover:bg-teal-600 px-8 py-4 rounded-2xl uppercase text-[10px] font-black transition-all border border-white/10"
                  >
                    Open Nav
                  </a>
                </div>
              )}

              {/* TACTICAL MAP */}
              <div className="flex-1 rounded-[2.5rem] overflow-hidden border border-white/5 min-h-[500px] relative">
                <MapContainer center={[12.924, 80.194]} zoom={11} style={{ height: "100%", width: "100%", background: "#0a0a0c" }}>
                  <TileLayer 
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                    className="map-tiles" // Add CSS for dark mode map filter
                  />
                  {safeZones.map(zone => (
                    <Marker key={zone.id} position={[zone.lat, zone.lng]} icon={safeIcon}>
                      <Popup>
                        <div className="p-2">
                          <strong className="text-slate-900 font-black uppercase text-xs">{zone.name}</strong>
                          <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">{zone.type} Facility</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CitizenDashboard;
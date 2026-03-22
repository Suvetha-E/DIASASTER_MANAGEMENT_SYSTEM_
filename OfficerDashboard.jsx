import React, { useState, useEffect, useMemo } from "react";
import { db, auth } from "../firebaseConfig";
import { 
  collection, query, onSnapshot, doc, updateDoc, serverTimestamp, orderBy, addDoc 
} from "firebase/firestore";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import toast from 'react-hot-toast'; // Integrated React Framework Notifications
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Tactical Markers logic remains the same
const incidentIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: "<div style='background-color:#ff4b2b; width:15px; height:15px; border-radius:50%; border:3px solid white; box-shadow: 0 0 10px #ff4b2b;'></div>",
  iconSize: [15, 15], iconAnchor: [7, 7]
});

const officerIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: "<div style='background-color:#00d2ff; width:15px; height:15px; border-radius:50%; border:3px solid white; box-shadow: 0 0 10px #00d2ff;'></div>",
  iconSize: [15, 15], iconAnchor: [7, 7]
});

const OfficerDashboard = () => {
  const [myMissions, setMyMissions] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [currentLoc, setCurrentLoc] = useState(null); 
  const [activeTab, setActiveTab] = useState("active"); 
  const [gpsStatus, setGpsStatus] = useState("Searching...");

  const user = auth.currentUser;

  // 1. Data Listeners (Optimized)
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "incidents"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const all = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const filtered = all.filter(inc => 
        inc.assigned_officers?.some(off => off.id === user.uid) || inc.assigned_to_id === user.uid
      );
      setMyMissions(filtered);
    });
    return () => unsubscribe();
  }, [user]);

  // GPS Sync Logic
  useEffect(() => {
    if (!user || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setCurrentLoc([latitude, longitude]);
      setGpsStatus("Active");
      updateDoc(doc(db, "users", user.uid), { 
        lat: latitude, lng: longitude, last_updated: serverTimestamp() 
      }).catch(() => setGpsStatus("Sync Error"));
    }, () => setGpsStatus("Signal Lost"), { enableHighAccuracy: true });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [user]);

  // 2. Safe Stats Calculation
  const resolvedMissions = useMemo(() => 
    myMissions.filter(m => m.status === 'Resolved'), 
  [myMissions]);

  const streakData = useMemo(() => {
    if (resolvedMissions.length === 0) return { streak: 0, badges: [] };
    // Safe timestamp check
    const dates = [...new Set(resolvedMissions.filter(m => m.resolved_at?.seconds)
      .map(m => new Date(m.resolved_at.seconds * 1000).toDateString())
    )].map(d => new Date(d)).sort((a, b) => b - a);

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < dates.length; i++) {
      const diff = Math.floor((today - dates[i]) / (1000 * 60 * 60 * 24));
      if (diff === i || diff === i - 1) streak++;
      else break;
    }
    return { streak };
  }, [resolvedMissions]);

  // 3. Tactical Actions
  const handleArrived = async (missionId) => {
    try {
      await updateDoc(doc(db, "incidents", missionId), { status: "On-Site", arrived_at: serverTimestamp() });
      toast.success("Arrival Logged: Perimeter Established");
    } catch (err) { toast.error("Sync Failure: Status not updated"); }
  };

  const handleFinalize = async (missionId) => {
    setUploading(true);
    try {
      await updateDoc(doc(db, "incidents", missionId), {
        status: "Resolved",
        resolved_at: serverTimestamp(),
        completed_by: user.email,
        evidence_photo: "RESOLVED_WITHOUT_IMAGE" 
      });
      toast.success("✅ MISSION COMPLETE: Impact recorded.");
    } catch (err) { toast.error("Resolution failed: " + err.message); } 
    finally { setUploading(false); }
  };

  const handleBackup = async () => {
    try {
      await addDoc(collection(db, "backup_requests"), {
        officer_id: user.uid, officer_email: user.email,
        lat: currentLoc ? currentLoc[0] : null, lng: currentLoc ? currentLoc[1] : null,
        status: "Active", timestamp: serverTimestamp() 
      });
      toast.error("⚠️ BACKUP REQUEST BROADCASTED!", { duration: 5000 });
    } catch (err) { toast.error(err.message); }
  };

  const activeMissions = myMissions.filter(m => m.status !== 'Resolved');

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-200 p-6 animate-fade-in">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* HUD OVERLAY */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#0f172a]/80 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-2xl relative">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-black uppercase italic tracking-tighter">Tactical HUD</h2>
                <span className={`text-[8px] font-black px-2 py-1 rounded-full border ${gpsStatus === 'Active' ? 'text-teal-400 border-teal-400/30' : 'text-red-400 border-red-400/30'}`}>
                    GPS: {gpsStatus}
                </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                <p className="text-4xl font-black text-white">{activeMissions.length}</p>
                <p className="text-[10px] text-cyan-400 font-black uppercase mt-2">Active</p>
              </div>
              <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                <p className="text-4xl font-black text-emerald-400">{resolvedMissions.length}</p>
                <p className="text-[10px] text-slate-400 font-black uppercase mt-2">Rescues</p>
              </div>
            </div>
            <button onClick={handleBackup} className="w-full bg-red-600/10 border-2 border-red-600/50 text-red-500 font-black py-4 rounded-2xl animate-pulse hover:bg-red-600/20 transition-all">
                ⚠️ REQUEST BACKUP
            </button>
          </div>

          <div className="bg-[#0f172a]/80 border border-white/10 p-2 rounded-[2rem] h-[300px] overflow-hidden">
             <MapContainer center={currentLoc || [13.0827, 80.2707]} zoom={14} style={{ height: "100%", width: "100%", filter: 'invert(1) hue-rotate(180deg) brightness(0.8)' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {currentLoc && <Marker position={currentLoc} icon={officerIcon}><Popup>Current Pos</Popup></Marker>}
                {activeMissions.map(m => m.lat && <Marker key={m.id} position={[m.lat, m.lng]} icon={incidentIcon}><Popup>{m.type}</Popup></Marker>)}
             </MapContainer>
          </div>
        </div>

        {/* MISSION FEED */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex bg-[#0f172a] p-1.5 rounded-2xl border border-white/5 w-fit">
            <button onClick={() => setActiveTab("active")} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${activeTab === 'active' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20' : 'text-slate-500 hover:text-white'}`}>Active Missions</button>
            <button onClick={() => setActiveTab("completed")} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${activeTab === 'completed' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-white'}`}>Impact Logs</button>
          </div>

          <div className="space-y-6">
              {activeTab === "active" ? (
                activeMissions.length > 0 ? activeMissions.map(m => (
                  <div key={m.id} className="bg-[#1e293b]/50 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/10 animate-fade-in">
                     <span className="text-[9px] px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 uppercase font-black tracking-widest">{m.status}</span>
                     <h2 className="text-2xl font-black text-white mt-4 mb-2">{m.type} @ {m.location_name}</h2>
                     <p className="text-slate-400 text-sm mb-6 leading-relaxed italic">"{m.description}"</p>
                     <div className="flex gap-4">
                        <button onClick={() => handleArrived(m.id)} disabled={m.status === "On-Site"} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase hover:bg-white/10 transition-all">Arrival</button>
                        <button onClick={() => handleFinalize(m.id)} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase transition-all shadow-lg shadow-cyan-600/20">Finalize</button>
                     </div>
                  </div>
                )) : <div className="text-center py-20 text-slate-600 font-black uppercase italic border-2 border-dashed border-white/5 rounded-[2.5rem]">Waiting for Deployment...</div>
              ) : (
                resolvedMissions.map(m => (
                  <div key={m.id} className="bg-white/5 p-6 rounded-3xl border border-white/5 flex gap-5 items-center animate-fade-in">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-xl">🛡️</div>
                    <div className="flex-1">
                      <p className="font-black text-white text-xs uppercase">{m.type} @ {m.location_name}</p>
                      <p className="text-[9px] text-slate-500 font-black uppercase mt-1">Resolution Successful</p>
                    </div>
                    <p className="text-[8px] text-slate-600 font-black">{m.resolved_at?.seconds ? new Date(m.resolved_at.seconds * 1000).toLocaleDateString() : "SYNCING"}</p>
                  </div>
                ))
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;
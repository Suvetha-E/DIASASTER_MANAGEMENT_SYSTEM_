import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { Activity, Shield, MapPin, CheckCircle } from 'lucide-react';

const OfficerActivity = () => {
  const [officers, setOfficers] = useState([]);

  useEffect(() => {
    // Sync only users with the RESPONDER role
    const q = query(collection(db, "users"), where("role", "==", "RESPONDER"));
    
    const unsub = onSnapshot(q, (snap) => {
      setOfficers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Officer Activity</h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">Live Field Personnel Status</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-teal-400">{officers.length}</p>
          <p className="text-[9px] text-slate-500 uppercase font-black">Active Responders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {officers.map((officer) => (
          <div key={officer.id} className="bg-[#121218] rounded-3xl border border-white/5 p-6 flex flex-col md:flex-row gap-6 hover:border-purple-500/30 transition-all group">
            
            {/* AVATAR & STATUS */}
            <div className="flex flex-col items-center gap-3">
              <div className="h-16 w-16 bg-purple-600/20 border border-purple-500/30 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-purple-600 transition-all duration-500">
                <Shield className="text-purple-400 group-hover:text-white" />
              </div>
              <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${officer.lat ? 'bg-teal-500/10 text-teal-500' : 'bg-slate-800 text-slate-500'}`}>
                {officer.lat ? 'Online' : 'Offline'}
              </span>
            </div>

            {/* OFFICER INFO */}
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">{officer.full_name || officer.email}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{officer.badge_id || 'ID: UNSPECIFIED'}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-slate-400 font-black uppercase flex items-center gap-1 justify-end">
                     <MapPin size={10} className="text-red-500" /> {officer.region || "Global"}
                   </p>
                </div>
              </div>

              {/* ACTIVITY PULSE */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                   <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Current Task</p>
                   <p className="text-xs font-bold text-teal-500 truncate">{officer.current_task || "Standby Mode"}</p>
                </div>
                <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                   <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Total Rescues</p>
                   <div className="flex items-center gap-2">
                     <CheckCircle size={12} className="text-emerald-500" />
                     <p className="text-xs font-bold text-white">{officer.total_rescues || 0}</p>
                   </div>
                </div>
              </div>

              {/* LAT/LNG COORDINATES */}
              <div className="text-[9px] font-mono text-slate-600 bg-black/20 p-2 rounded-lg flex justify-between">
                <span>LAT: {officer.lat || '0.0000'}</span>
                <span>LNG: {officer.lng || '0.0000'}</span>
              </div>
            </div>
          </div>
        ))}

        {officers.length === 0 && (
          <div className="col-span-full py-20 bg-slate-900/20 border-2 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center justify-center space-y-4">
            <Activity className="text-slate-700 animate-pulse" size={48} />
            <p className="text-slate-600 font-black italic uppercase text-sm">Waiting for Personnel Synchronization...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OfficerActivity;
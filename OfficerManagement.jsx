import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { Shield, MapPin, Radio, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const OfficerManagement = () => {
  const [officers, setOfficers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSector, setFilterSector] = useState("All");

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "RESPONDER"));
    const unsub = onSnapshot(q, (snap) => {
      setOfficers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  const handlePing = (name) => {
    toast(`📡 Pinging ${name}... Signal Locked.`, {
      icon: '⚡',
      style: { 
        borderRadius: '12px', background: '#a855f7', color: '#fff', 
        fontWeight: 'bold', fontSize: '12px', border: '1px solid #c084fc'
      },
    });
  };

  // Tactical Filtering Logic
  const filteredOfficers = officers.filter(off => {
    const matchesSearch = (off.full_name || off.email).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = filterSector === "All" || off.region === filterSector;
    return matchesSearch && matchesSector;
  });

  // Extract unique sectors for the filter dropdown
  const sectors = ["All", ...new Set(officers.map(off => off.region).filter(Boolean))];

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/5 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Personnel Control</h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Active Responder Directory</p>
        </div>
        
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* SEARCH BAR */}
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input 
              type="text" 
              placeholder="Search Name/Badge..." 
              className="w-full bg-[#121218] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:border-purple-500 outline-none transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* SECTOR FILTER */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <select 
              className="bg-[#121218] border border-white/10 rounded-xl py-2.5 pl-10 pr-8 text-xs font-bold appearance-none outline-none focus:border-purple-500 transition-all uppercase tracking-widest"
              onChange={(e) => setFilterSector(e.target.value)}
            >
              {sectors.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* OFFICER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOfficers.map(officer => (
          <div key={officer.id} className="bg-[#121218] rounded-[2rem] border border-white/5 p-6 hover:border-purple-500/40 transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="h-12 w-12 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-900/20 group-hover:scale-110 transition-transform">
                <Shield size={20} className="text-white" />
              </div>
              
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                officer.status === 'On-Site' ? 'bg-orange-500/10 text-orange-500' : 'bg-teal-500/10 text-teal-400'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                  officer.status === 'On-Site' ? 'bg-orange-500' : 'bg-teal-400'
                }`}></span>
                {officer.status || 'Ready'}
              </div>
            </div>

            <h3 className="text-lg font-bold text-white mb-1 truncate">{officer.full_name || officer.email}</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4 italic border-l-2 border-purple-500 pl-2">
              ID: {officer.badge_id || 'RE-2026'}
            </p>

            <div className="space-y-3 pt-4 border-t border-white/5 text-slate-400 text-xs font-medium">
              <div className="flex items-center gap-3 bg-white/5 p-2 rounded-lg">
                <MapPin size={14} className="text-red-500" />
                <span>Sector: {officer.region || "Unassigned"}</span>
              </div>
              <div className="flex items-center gap-3 bg-white/5 p-2 rounded-lg">
                <Radio size={14} className="text-blue-500" />
                <span className="truncate">Task: {officer.current_mission || "Standing By"}</span>
              </div>
            </div>
            
            <button 
              onClick={() => handlePing(officer.full_name || officer.email)}
              className="w-full mt-6 py-4 bg-slate-800 hover:bg-purple-600 text-white text-[10px] font-black uppercase rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              Initialize Direct Comms
            </button>
          </div>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filteredOfficers.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[3rem]">
          <p className="text-slate-600 font-black italic uppercase tracking-widest">No matching personnel found in this sector</p>
        </div>
      )}
    </div>
  );
};

export default OfficerManagement;
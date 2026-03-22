import React, { useState, useEffect, useMemo } from "react";
import { db, auth } from "../firebaseConfig";
import { useNavigate } from "react-router-dom";
import { 
  collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp, orderBy 
} from "firebase/firestore";
import { LogOut, Search, ShieldAlert, RefreshCw, Users } from 'lucide-react';
import toast from 'react-hot-toast'; 

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [officerLocations, setOfficerLocations] = useState([]); 
  const [volunteers, setVolunteers] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [deploySelections, setDeploySelections] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 1. Unified Data Sync
  useEffect(() => {
    const unsubInc = onSnapshot(query(collection(db, "incidents"), orderBy("timestamp", "desc")), (snap) => {
      setIncidents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLastSync(new Date().toLocaleTimeString());
    });
    
    const unsubResponders = onSnapshot(query(collection(db, "users"), where("role", "==", "RESPONDER")), (snap) => {
      setOfficerLocations(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubVolunteers = onSnapshot(query(collection(db, "users"), where("isVolunteer", "==", true)), (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubInc(); unsubResponders(); unsubVolunteers(); };
  }, []);

  const handleLogout = () => {
    auth.signOut().then(() => {
      toast.success("Terminal Session Terminated");
      navigate("/login");
    });
  };

  const manualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
    toast.success("Manual Sync Successful");
  };

  // 2. Dispatch Logic
  const handleDispatch = async (incidentId, currentAssigned = []) => {
    const selection = deploySelections[incidentId];
    if (!selection) return toast.error("Select a unit first!");
    
    try {
      const unit = JSON.parse(selection);
      if (currentAssigned.some(assigned => assigned.id === unit.id)) {
        return toast.error("Unit already on-site.");
      }

      await updateDoc(doc(db, "incidents", incidentId), {
        status: "Dispatched",
        assigned_officers: [...currentAssigned, { 
          id: unit.id, 
          name: unit.name, 
          type: unit.type,
          dispatched_at: new Date().toISOString() 
        }],
        updated_at: serverTimestamp()
      });

      setDeploySelections(prev => {
        const next = { ...prev };
        delete next[incidentId];
        return next;
      });

      toast.success(`🚀 Deployed: ${unit.name}`);
    } catch (err) { 
      toast.error("Dispatch Failed");
    }
  };

  // 3. Memoized Filtering & Searching
  const displayList = useMemo(() => {
    return incidents.filter(i => {
      const matchesTab = activeTab === "pending" ? i.status === "Pending" : 
                         activeTab === "active" ? (i.status === "Dispatched" || i.status === "On-Site") : 
                         i.status === "Resolved";
      const matchesSearch = i.type.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            i.location_name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [incidents, activeTab, searchTerm]);

  return (
    <div className="animate-fade-in space-y-8 pb-10 p-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-white/5 pb-8 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-purple-600/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-500 shadow-lg shadow-purple-500/5">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter text-white">Tasks & Dispatch</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Operational Command Center</span>
              <span className="text-slate-700">|</span>
              <span className="text-[9px] text-teal-500 font-bold uppercase tracking-[0.2em] flex items-center gap-1">
                <Users size={10} /> {officerLocations.length + volunteers.length} Units Online
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          {/* SEARCH BOX */}
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input 
              type="text"
              placeholder="Filter incidents..."
              className="w-full bg-[#121218] border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none focus:border-purple-500 transition-all shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex bg-[#121218] p-1.5 rounded-2xl border border-white/5 shadow-inner">
             {["pending", "active", "resolved"].map(tab => (
               <button 
                 key={tab} 
                 onClick={() => setActiveTab(tab)} 
                 className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all duration-300 ${
                   activeTab === tab ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/40' : 'text-slate-500 hover:text-white'
                 }`}
               >
                 {tab}
               </button>
             ))}
          </div>

          <div className="flex gap-2">
            <button 
              onClick={manualRefresh}
              className="p-3.5 bg-slate-800/50 border border-white/5 text-slate-400 rounded-2xl hover:text-white transition-all"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-3.5 bg-red-600/10 border border-red-500/20 text-red-500 rounded-2xl text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all active:scale-95"
            >
              <LogOut size={14} /> Exit
            </button>
          </div>
        </div>
      </div>

      {/* TASK FEED */}
      <div className="grid grid-cols-1 gap-6">
        <div className="flex justify-between items-center px-4">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Incident Feed</p>
          <p className="text-[9px] font-bold text-slate-700 uppercase">Last Tactical Sync: {lastSync}</p>
        </div>

        {displayList.map(inc => (
          <div key={inc.id} className="bg-[#121218] p-8 rounded-[2.5rem] border border-white/5 shadow-xl transition-all hover:border-purple-500/30 group">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
              
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <span className={`h-2.5 w-2.5 rounded-full animate-pulse shadow-[0_0_8px] ${
                    inc.severity === 'CRITICAL' ? 'bg-red-500 shadow-red-500/50' : 'bg-orange-500 shadow-orange-500/50'
                  }`}></span>
                  <h3 className="text-2xl font-bold text-white tracking-tight">{inc.type} @ {inc.location_name}</h3>
                </div>
                <p className="text-slate-400 text-sm italic leading-relaxed max-w-2xl">"{inc.description}"</p>
                
                <div className="flex flex-wrap gap-3 pt-3">
                  <span className="text-[9px] font-black uppercase text-slate-500 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 tracking-tighter">
                    REF: {inc.id.slice(-6).toUpperCase()}
                  </span>
                  <span className={`text-[9px] font-black uppercase px-3 py-1.5 rounded-lg border tracking-tighter ${
                    inc.severity === 'CRITICAL' ? 'text-red-400 border-red-500/20 bg-red-500/5' : 'text-orange-400 border-orange-500/20 bg-orange-500/5'
                  }`}>
                    Priority: {inc.severity}
                  </span>
                </div>
              </div>
              
              {inc.status !== "Resolved" && (
                <div className="flex flex-col sm:flex-row gap-3 min-w-[320px]">
                  <select 
                    className="bg-black/60 p-4 rounded-2xl text-[10px] font-black uppercase text-slate-300 border border-white/10 outline-none focus:border-purple-500 transition-all cursor-pointer hover:bg-black/80"
                    onChange={(e) => setDeploySelections({ ...deploySelections, [inc.id]: e.target.value })}
                    value={deploySelections[inc.id] || ""}
                  >
                    <option value="">Select Response Unit</option>
                    <optgroup label="Official Personnel" className="bg-[#121218]">
                      {officerLocations.map(o => (
                        <option key={o.id} value={JSON.stringify({id: o.id, name: o.full_name || o.email, type: 'OFFICER'})}>
                          {o.full_name || o.email}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Civil Volunteers" className="bg-[#121218]">
                      {volunteers.map(v => (
                        <option key={v.id} value={JSON.stringify({id: v.id, name: v.full_name || v.email, type: 'VOLUNTEER'})}>
                          {v.full_name || v.email}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <button 
                    onClick={() => handleDispatch(inc.id, inc.assigned_officers || [])} 
                    className="bg-purple-600 px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-purple-500 active:bg-purple-700 transition-all shadow-lg active:scale-95 text-white disabled:opacity-50"
                  >
                    Dispatch
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {displayList.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-white/5 rounded-[3rem] bg-white/[0.01]">
            <p className="text-slate-600 font-black italic uppercase tracking-[0.2em] text-xs">
              No Missions found matching current filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
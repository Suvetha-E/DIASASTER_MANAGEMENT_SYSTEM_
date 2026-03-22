import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { 
  collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, deleteDoc, doc 
} from "firebase/firestore";
import { Megaphone, ShieldAlert, History, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const GlobalAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [formData, setFormData] = useState({ type: "Flood", location: "", message: "", severity: "HIGH" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "alerts"), orderBy("timestamp", "desc"), limit(10));
    const unsub = onSnapshot(q, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!formData.location || !formData.message) return toast.error("Tactical Data Incomplete");
    
    setLoading(true);
    try {
      await addDoc(collection(db, "alerts"), {
        ...formData,
        verified: true,
        timestamp: serverTimestamp(),
      });
      toast.success("🚨 GLOBAL BROADCAST INITIALIZED");
      setFormData({ type: "Flood", location: "", message: "", severity: "HIGH" });
    } catch (err) {
      toast.error("Broadcast Interrupted");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-10 animate-fade-in bg-[#0a0a0c] min-h-screen">
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Broadcast Hub</h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">Mass Emergency Notification System</p>
        </div>
        <ShieldAlert className="text-red-600 animate-pulse" size={32} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <form onSubmit={handleBroadcast} className="bg-[#121218] border border-red-500/20 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
            <h3 className="text-xs font-black uppercase text-red-500 tracking-widest flex items-center gap-2">
              <Megaphone size={14} /> New Global Dispatch
            </h3>
            <div className="space-y-4">
              <input 
                type="text" placeholder="Target Location"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl text-xs text-white"
              />
              <textarea 
                placeholder="Emergency Message..."
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl text-xs text-white h-32 resize-none"
              />
              <button 
                type="submit" disabled={loading}
                className="w-full bg-red-600 hover:bg-red-500 py-4 rounded-2xl font-black uppercase text-[11px] transition-all shadow-lg"
              >
                {loading ? "Transmitting..." : "Initialize Mass Alert"}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 bg-[#121218]/50 border border-white/5 p-8 rounded-[2.5rem]">
          <h3 className="text-xs font-black uppercase text-slate-500 mb-6 tracking-widest">Transmission History</h3>
          <div className="space-y-4">
            {alerts.map(alert => (
              <div key={alert.id} className="bg-black/40 p-4 rounded-2xl border border-white/5 flex justify-between items-center group">
                <div>
                  <p className="font-bold text-sm text-white">{alert.type} @ {alert.location}</p>
                  <p className="text-[10px] text-slate-500">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalAlerts;
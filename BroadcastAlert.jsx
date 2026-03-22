import React, { useState } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Megaphone, Send, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const BroadcastAlert = () => {
  const [alert, setAlert] = useState({ type: 'Evacuation', location: '', description: '' });
  const [loading, setLoading] = useState(false);

  const send = async () => {
    // 1. Client-side Validation
    if (!alert.location.trim() || !alert.description.trim()) {
      return toast.error("Tactical Error: Incomplete Intel", {
        style: { background: '#121218', color: '#ef4444', border: '1px solid #ef4444' }
      });
    }

    setLoading(true);
    try {
      // 2. Push to Firestore
      await addDoc(collection(db, "alerts"), { 
        ...alert, 
        verified: true, 
        timestamp: serverTimestamp(),
        priority: "HIGH" // Flagging for the system ticker
      });

      // 3. Success UI Feedback
      toast.success("🚨 GLOBAL BROADCAST EXECUTED", {
        duration: 5000,
        style: { 
          background: '#064e3b', 
          color: '#fff', 
          fontWeight: 'black', 
          letterSpacing: '0.1em',
          border: '1px solid #10b981' 
        }
      });

      // 4. Reset Form
      setAlert({ type: 'Evacuation', location: '', description: '' });
    } catch (e) { 
      // 5. Detailed Error Logging
      console.error("Broadcast Logic Failure:", e.code, e.message);
      toast.error(`Broadcast Failed: ${e.code === 'permission-denied' ? 'Unauthorized Access' : 'Link Down'}`); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-red-950/20 border border-red-500/30 p-10 rounded-[3rem] shadow-2xl shadow-red-900/10 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-600/20">
              <Megaphone size={24} />
            </div>
            <h2 className="text-white font-black uppercase italic text-2xl tracking-tighter">Emergency Hub</h2>
          </div>
          <AlertTriangle className="text-red-500/40" size={20} />
        </div>

        <div className="space-y-5">
          {/* Incident Type Selector */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-red-500 tracking-widest ml-2">Broadcast Category</label>
            <select 
              className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-red-500 transition-all cursor-pointer" 
              value={alert.type} 
              onChange={e => setAlert({...alert, type: e.target.value})}
            >
              <option value="Evacuation">Evacuation Order</option>
              <option value="Flood Warning">Flood Warning</option>
              <option value="Chemical Hazard">Chemical Hazard</option>
              <option value="Medical Emergency">Medical Emergency</option>
              <option value="Security Lockdown">Security Lockdown</option>
            </select>
          </div>

          {/* Location Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2">Deployment Perimeter</label>
            <input 
              placeholder="e.g. North Sector 7 / Metro Station" 
              className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-red-500 transition-all" 
              value={alert.location} 
              onChange={e => setAlert({...alert, location: e.target.value})} 
            />
          </div>

          {/* Instructions Textarea */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2">Tactical Instructions</label>
            <textarea 
              placeholder="Directives for civilians (e.g. Move to higher ground immediately)..." 
              className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white h-32 outline-none focus:border-red-500 transition-all resize-none" 
              value={alert.description} 
              onChange={e => setAlert({...alert, description: e.target.value})} 
            />
          </div>

          {/* Execute Button */}
          <button 
            onClick={send} 
            disabled={loading}
            className="w-full bg-red-600 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.4em] text-white hover:bg-red-500 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-red-900/20"
          >
            <Send size={16} /> {loading ? "TRANSMITTING..." : "EXECUTE BROADCAST"}
          </button>
        </div>
      </div>
      
      <p className="text-center text-[9px] text-slate-600 font-bold uppercase tracking-widest">
        Note: All broadcasts are logged and attributed to your officer credentials.
      </p>
    </div>
  );
};

export default BroadcastAlert;
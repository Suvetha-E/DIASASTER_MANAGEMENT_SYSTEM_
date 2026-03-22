import React, { useState, useEffect } from "react";
import { db, auth } from "../firebaseConfig";
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { ClipboardList, CheckCircle, MapPin, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const OfficerTasks = () => {
  const [tasks, setTasks] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // Listen for all incidents that are NOT resolved
    const q = query(collection(db, "incidents"), where("status", "!=", "Resolved"));
    
    const unsub = onSnapshot(q, (snap) => {
      const allIncidents = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Filter for tasks where THIS specific officer's ID is in the assigned_officers array
      const myTasks = allIncidents.filter(inc => 
        inc.assigned_officers?.some(off => off.id === user.uid)
      );
      
      setTasks(myTasks);
    });

    return () => unsub();
  }, [user]);

  const updateStatus = async (taskId, newStatus) => {
    try {
      await updateDoc(doc(db, "incidents", taskId), {
        status: newStatus,
        updated_at: serverTimestamp()
      });
      toast.success(`Mission Status: ${newStatus}`);
    } catch (err) {
      toast.error("Status Update Failed");
    }
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">My Active Tasks</h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Field Operations Feed</p>
        </div>
        <div className="bg-purple-600/10 border border-purple-500/20 px-4 py-2 rounded-xl">
          <span className="text-purple-400 font-black text-xs">{tasks.length} Assigned</span>
        </div>
      </div>

      <div className="grid gap-6">
        {tasks.map(task => (
          <div key={task.id} className="bg-[#121218] p-8 rounded-[2.5rem] border border-white/5 shadow-xl group hover:border-purple-500/30 transition-all">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full animate-pulse ${task.severity === 'CRITICAL' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                  <h3 className="text-xl font-bold text-white">{task.type} @ {task.location_name}</h3>
                </div>
                <p className="text-slate-400 text-sm italic max-w-xl">"{task.description}"</p>
                <div className="flex gap-4">
                   <span className="text-[9px] font-black uppercase text-slate-500 flex items-center gap-1">
                     <MapPin size={10} /> {task.location_name}
                   </span>
                   <span className="text-[9px] font-black uppercase text-teal-500 flex items-center gap-1">
                     <AlertCircle size={10} /> Status: {task.status}
                   </span>
                </div>
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                <button 
                  onClick={() => updateStatus(task.id, "On-Site")}
                  className="flex-1 md:flex-none px-6 py-3 bg-orange-600/10 text-orange-500 border border-orange-500/20 rounded-xl text-[10px] font-black uppercase hover:bg-orange-600 hover:text-white transition-all"
                >
                  On-Site
                </button>
                <button 
                  onClick={() => updateStatus(task.id, "Resolved")}
                  className="flex-1 md:flex-none px-6 py-3 bg-teal-600/10 text-teal-400 border border-teal-500/20 rounded-xl text-[10px] font-black uppercase hover:bg-teal-600 hover:text-white transition-all"
                >
                  Resolved
                </button>
              </div>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[3rem]">
            <ClipboardList className="mx-auto text-slate-800 mb-4" size={48} />
            <p className="text-slate-600 font-black italic uppercase text-xs tracking-widest">No field assignments found</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- THIS LINE IS THE FIX ---
export default OfficerTasks;
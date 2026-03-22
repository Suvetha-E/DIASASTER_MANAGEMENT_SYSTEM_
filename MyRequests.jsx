import React, { useState, useEffect } from "react";
import { db, auth } from "../firebaseConfig";
import { collection, query, where, onSnapshot } from "firebase/firestore";

const MyRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, "incidents"), where("reporter_id", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">My Active Signals</h2>
      <div className="grid gap-4">
        {requests.map(req => (
          <div key={req.id} className="bg-[#121218] border border-white/5 p-6 rounded-[2rem] flex justify-between items-center">
            <div>
              <p className="text-xs font-black text-purple-500 uppercase tracking-widest">{req.type}</p>
              <h3 className="text-lg font-bold text-white mt-1">{req.locationName}</h3>
            </div>
            <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
               <span className="text-[10px] font-black text-teal-400 uppercase tracking-widest">{req.status}</span>
            </div>
          </div>
        ))}
        {requests.length === 0 && <p className="text-slate-600 font-bold italic">No rescue signals active.</p>}
      </div>
    </div>
  );
};

export default MyRequests;
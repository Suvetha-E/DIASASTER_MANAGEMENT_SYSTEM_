import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { Users, Heart } from 'lucide-react';

const VolunteersList = () => {
  const [volunteers, setVolunteers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "users"), where("isVolunteer", "==", true));
    const unsub = onSnapshot(q, (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Civilian Volunteers</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {volunteers.map(vol => (
          <div key={vol.id} className="bg-[#121218] border border-white/5 p-6 rounded-[2rem] flex items-center gap-4">
            <div className="h-12 w-12 bg-teal-500/10 rounded-2xl flex items-center justify-center text-teal-500">
              <Heart size={20} />
            </div>
            <div>
              <p className="text-white font-bold">{vol.full_name || vol.email}</p>
              <p className="text-[10px] text-slate-500 uppercase font-black">{vol.skills || 'General Support'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VolunteersList;
import React, { useState } from "react";
import { db, auth } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { LifeBuoy, Send, MapPin } from "lucide-react";
import toast from "react-hot-toast";

const RequestRescue = () => {
  const [loading, setLoading] = useState(false);
  const [request, setRequest] = useState({ type: "Medical", locationName: "", description: "" });

  const handleSOS = async () => {
    if (!request.locationName || !request.description) return toast.error("Please provide location details.");
    
    setLoading(true);
    const tid = toast.loading("Transmitting SOS Signal...");

    try {
      // Get GPS Coords
      const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
      
      await addDoc(collection(db, "incidents"), {
        ...request,
        reporter_id: auth.currentUser.uid,
        status: "Pending",
        severity: "CRITICAL",
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        timestamp: serverTimestamp()
      });

      toast.success("🚨 SIGNAL RECEIVED. Responders Dispatched.", { id: tid });
      setRequest({ type: "Medical", locationName: "", description: "" });
    } catch (e) {
      toast.error("GPS Lock Failed. Signal weak.", { id: tid });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <div className="bg-[#121218] border border-teal-500/30 p-10 rounded-[3rem] shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 bg-teal-600 rounded-2xl flex items-center justify-center text-white animate-pulse">
            <LifeBuoy size={24} />
          </div>
          <h2 className="text-white font-black uppercase italic text-2xl">Request Rescue</h2>
        </div>

        <div className="space-y-4">
          <select 
            className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-teal-500"
            value={request.type} onChange={e => setRequest({...request, type: e.target.value})}
          >
            <option>Medical Emergency</option>
            <option>Flood Trapped</option>
            <option>Fire Hazard</option>
          </select>

          <input 
            placeholder="Nearest Landmark / Apartment Name"
            className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-teal-500"
            value={request.locationName} onChange={e => setRequest({...request, locationName: e.target.value})}
          />

          <textarea 
            placeholder="Describe the situation..."
            className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white h-32 outline-none focus:border-teal-500"
            value={request.description} onChange={e => setRequest({...request, description: e.target.value})}
          />

          <button 
            onClick={handleSOS} disabled={loading}
            className="w-full bg-teal-600 py-4 rounded-2xl font-black uppercase text-xs tracking-widest text-white hover:bg-teal-500 transition-all"
          >
            {loading ? "TRANSMITTING..." : "SEND SOS SIGNAL"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestRescue;
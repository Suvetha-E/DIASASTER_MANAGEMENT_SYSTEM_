import React, { useState } from "react";
import { db, auth } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import toast from "react-hot-toast";

const ReportIncident = () => {
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [formData, setFormData] = useState({ type: "Medical", severity: "High", locationName: "", description: "" });

  const storage = getStorage();

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!formData.description) return toast.error("Describe the emergency");
    setLoading(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        let photoUrl = null;
        if (imageFile) {
          const sRef = ref(storage, `citizen_sos/${auth.currentUser.uid}_${Date.now()}`);
          await uploadBytes(sRef, imageFile);
          photoUrl = await getDownloadURL(sRef);
        }

        await addDoc(collection(db, "incidents"), {
          ...formData,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          reported_by: auth.currentUser.uid,
          status: "Pending",
          evidence_photo: photoUrl,
          timestamp: serverTimestamp(),
        });

        toast.success("🚨 EMERGENCY SIGNAL TRANSMITTED");
        setFormData({ type: "Medical", severity: "High", locationName: "", description: "" });
        setImageFile(null);
      } catch (err) { toast.error(err.message); } finally { setLoading(false); }
    }, () => {
      toast.error("GPS Lock Failed. Signal required.");
      setLoading(false);
    });
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-10 bg-slate-900 rounded-[3rem] border border-white/10 shadow-2xl animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black italic uppercase text-white tracking-tighter">Tactical Dispatch</h2>
        <p className="text-[10px] text-red-500 font-black uppercase tracking-[0.3em] mt-2">Satellite Linked Interface</p>
      </div>

      <form onSubmit={handleBroadcast} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
           {[ { l: 'Flood', i: '🌊' }, { l: 'Fire', i: '🔥' }, { l: 'Medical', i: '🚑' }, { l: 'Quake', i: '🫨' } ].map((t) => (
              <button type="button" key={t.l} onClick={() => setFormData({...formData, type: t.l})}
                className={`flex flex-col items-center p-5 rounded-3xl border-2 transition-all 
                  ${formData.type === t.l ? 'border-red-500 bg-red-500/20 text-red-400' : 'border-white/5 bg-slate-950 text-slate-500'}`}
              >
                <span className="text-3xl mb-2">{t.i}</span>
                <span className="text-[10px] font-black uppercase">{t.l}</span>
              </button>
           ))}
        </div>

        <div className="space-y-4">
           <input type="text" placeholder="Landmark / Floor / Street" className="w-full bg-slate-950 p-5 rounded-2xl text-white border border-white/5 outline-none focus:border-red-500"
              value={formData.locationName} onChange={(e) => setFormData({...formData, locationName: e.target.value})} />
           
           <textarea placeholder="Describe context (e.g., 'Trapped on 2nd floor, 3 people')" className="w-full bg-slate-950 p-5 rounded-2xl text-white border border-white/5 h-32 outline-none focus:border-red-500"
              value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
        </div>

        <div className="flex gap-4 items-center">
            <label className="flex-1 cursor-pointer bg-slate-800 p-4 rounded-2xl border border-dashed border-white/20 text-center hover:bg-slate-700 transition-all">
                <span className="text-[10px] font-black uppercase text-slate-400">{imageFile ? "✅ Photo Ready" : "📸 Upload Evidence"}</span>
                <input type="file" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
            </label>
            <button type="submit" disabled={loading} className="flex-[2] py-5 bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl uppercase tracking-widest shadow-[0_0_30px_rgba(220,38,38,0.3)] transition-all">
                {loading ? "Transmitting..." : "Broadcast SOS"}
            </button>
        </div>
      </form>
    </div>
  );
};

export default ReportIncident;
import React, { useState } from "react";
import { db, auth } from "../firebaseConfig";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { Heart, Shield, Users, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const VolunteerSignup = () => {
  const [loading, setLoading] = useState(false);
  const [signedUp, setSignedUp] = useState(false);

  const handleEnroll = async () => {
    setLoading(true);
    const user = auth.currentUser;

    try {
      // Add user to the global volunteers list or update their user profile
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        isVolunteer: true,
        enrolledAt: new Date().toISOString()
      });

      // Optional: Add to a global 'volunteers' collection
      // await addDoc(collection(db, "volunteers"), { uid: user.uid, name: user.displayName });

      setSignedUp(true);
      toast.success("ENROLLMENT SUCCESSFUL: You are now a registered Guardian.");
    } catch (error) {
      toast.error("Enrollment Failed: Connection Interrupted.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-[#121218] border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="bg-purple-600/10 p-12 text-center border-b border-white/5">
          <Heart className="mx-auto text-purple-500 mb-6" size={48} fill="currentColor" />
          <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">Volunteer Corps</h1>
          <p className="text-[10px] text-purple-400 font-black uppercase tracking-[0.3em] mt-2">Auxiliary Support Division</p>
        </div>

        <div className="p-12 space-y-8 text-center">
          {!signedUp ? (
            <>
              <p className="text-slate-400 leading-relaxed max-w-lg mx-auto italic text-sm">
                "In times of crisis, the community is our strongest asset. Join the auxiliary rescue team to assist with resource distribution and non-critical support."
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                  <Shield className="text-teal-500 mb-3" size={20} />
                  <h4 className="text-white font-bold text-xs uppercase">Safe Logistics</h4>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase">Help manage relief camp supplies and food distribution.</p>
                </div>
                <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                  <Users className="text-blue-500 mb-3" size={20} />
                  <h4 className="text-white font-bold text-xs uppercase">Crowd Control</h4>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase">Assist citizens in following evacuation protocols.</p>
                </div>
                <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                  <Heart className="text-red-500 mb-3" size={20} />
                  <h4 className="text-white font-bold text-xs uppercase">First Aid</h4>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase">Provide basic medical support under officer guidance.</p>
                </div>
              </div>

              <button 
                onClick={handleEnroll}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-500 text-white px-12 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.4em] transition-all shadow-xl shadow-purple-900/20 active:scale-95 disabled:opacity-50"
              >
                {loading ? "PROCESSING ENROLLMENT..." : "ENLIST AS VOLUNTEER"}
              </button>
            </>
          ) : (
            <div className="py-10 space-y-6">
              <CheckCircle size={64} className="mx-auto text-teal-500" />
              <h2 className="text-2xl font-black text-white uppercase italic">Active Status Confirmed</h2>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                Watch the "Live Alerts" feed for deployment instructions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerSignup;
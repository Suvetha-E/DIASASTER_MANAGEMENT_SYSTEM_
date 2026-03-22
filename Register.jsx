import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import toast from "react-hot-toast"; 
import bgLogin from '../bg-login.jpg'; 

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", phone: "",
    role: "CITIZEN",
    location: "Delhi",
    badgeId: "", 
    skills: "" 
  });
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const registrationPromise = (async () => {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      const formattedPhone = formData.phone.startsWith('+') ? formData.phone : `+91${formData.phone}`;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        full_name: formData.name,
        email: formData.email,
        role: formData.role,
        isVolunteer: formData.role === "VOLUNTEER",
        skills: formData.role === "VOLUNTEER" ? formData.skills : "",
        region: formData.location,
        phone: formattedPhone,
        created_at: new Date()
      });

      const response = await fetch("http://localhost:8081/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          full_name: formData.name,
          email: formData.email,
          role: formData.role,
          badge_id: formData.badgeId,
          region: formData.location,
          isVolunteer: formData.role === "VOLUNTEER",
          skills: formData.skills
        }),
      });

      if (!response.ok) throw new Error("Backend Sync Failed");
      return `Account Initialized: ${formData.role}`;
    })();

    toast.promise(registrationPromise, {
      loading: 'Securing Profile...',
      success: (msg) => { setLoading(false); setTimeout(() => navigate("/login"), 2000); return <b>{msg}</b>; },
      error: (err) => { setLoading(false); return `Error: ${err.message}`; },
    });
  };

  const inputStyle = `w-full p-3 bg-gray-800 rounded-lg text-white border border-white/5 outline-none focus:border-teal-500 transition-all text-sm`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center relative" style={{ backgroundImage: `url(${bgLogin})` }}>
      {/* 🟢 CHANGE: Removed 'backdrop-blur-sm' and adjusted opacity to 'bg-black/40' for clarity */}
      <div className="absolute inset-0 bg-black/40"></div>
      
      <form onSubmit={handleSubmit} className="relative z-10 bg-slate-900/95 p-8 rounded-[2rem] shadow-2xl w-96 space-y-4 border border-white/10">
        <h2 className="text-2xl font-black text-center text-teal-400 uppercase italic tracking-tighter">GuardianSync</h2>
        
        <div className="space-y-3">
          <input type="text" placeholder="Full Name" required className={inputStyle} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          <input type="email" placeholder="Email Address" required className={inputStyle} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input type="tel" placeholder="Mobile Number" required className={inputStyle} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          <input type="password" placeholder="Password" required className={inputStyle} onChange={(e) => setFormData({...formData, password: e.target.value})} />

          <div className="space-y-1">
            <label className="text-[9px] font-black text-gray-500 uppercase ml-1 tracking-widest">Select Role</label>
            <select className={inputStyle} value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
              <option value="CITIZEN">Standard Citizen</option>
              <option value="VOLUNTEER">Civilian Volunteer</option>
              <option value="RESPONDER">Field Officer</option>
              <option value="ADMIN">System Administrator</option>
            </select>
          </div>

          {formData.role === "VOLUNTEER" && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <input 
                type="text" 
                placeholder="Special Skills (First Aid, Diving, etc.)" 
                className={`${inputStyle} border-teal-500/30 bg-teal-500/5`} 
                required 
                onChange={(e) => setFormData({...formData, skills: e.target.value})} 
              />
            </div>
          )}

          {(formData.role === "ADMIN" || formData.role === "RESPONDER") && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <input 
                type="password" 
                placeholder="Enter Secret Access Key" 
                className={`${inputStyle} border-red-500/30 bg-red-500/5`} 
                required 
                onChange={(e) => setFormData({...formData, badgeId: e.target.value})} 
              />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="w-full bg-teal-600 p-4 rounded-xl font-black uppercase text-[11px] text-white hover:bg-teal-500 transition-all shadow-lg active:scale-95">
          {loading ? "Establishing Link..." : "Initialize Account"}
        </button>
      </form>
    </div>
  );
};

export default Register;
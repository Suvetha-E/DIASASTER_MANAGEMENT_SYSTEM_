import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth, db } from "../firebaseConfig"; 
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore"; 
import toast from "react-hot-toast"; 
import bgLogin from '../bg-login.jpg';

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("citizen"); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [specialId, setSpecialId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const SECRET_ACCESS_KEY = "MY_SECRET_KEY"; 

    try {
      // 1. Secret Key Validation
      if ((role === "officer" || role === "admin") && specialId !== SECRET_ACCESS_KEY) {
        setLoading(false);
        return toast.error("❌ Invalid Secret Access Key.");
      }

      const cleanEmail = email.trim(); 
      const cleanPassword = password.trim(); 

      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      const user = userCredential.user;

      // 2. Firestore Profile Sync
      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const serverRole = userData.role; 

        // 3. Role Guard
        const selectedRole = role === "officer" ? "RESPONDER" : role.toUpperCase();

        if (serverRole !== selectedRole) {
          await signOut(auth); 
          setLoading(false);
          return toast.error(`❌ Access Denied: Registered as ${serverRole}.`);
        }

        // 4. Success Redirection (CRITICAL FIXES HERE)
        toast.success(`Welcome back, ${userData.full_name || 'Guardian'}`);
        
        if (serverRole === 'ADMIN') {
          navigate('/admin-dashboard');
        } else if (serverRole === 'RESPONDER') {
          // Pointing to the specific module used in App.jsx
          navigate('/officer-tasks'); 
        } else {
          navigate('/citizen-dashboard');
        }

      } else {
        await signOut(auth);
        toast.error("❌ Profile Sync Error.");
      }
    } catch (error) {
      toast.error(`❌ Authentication Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getTabStyle = (activeRole) => `flex-1 py-2 text-[10px] font-black uppercase transition-all duration-300 rounded-md ${
    role === activeRole ? "bg-teal-600 text-white shadow-lg" : "bg-transparent text-gray-500 hover:text-white"
  }`;
  
  const inputStyle = `block w-full rounded-lg border border-gray-700 bg-gray-900/60 py-2.5 px-4 text-white placeholder-gray-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm transition-all duration-200`;

  return (
    <div 
      className="flex min-h-screen items-center justify-center bg-cover bg-center bg-fixed px-4 animate-fade-in" 
      style={{ backgroundImage: `url(${bgLogin})` }}
    >
      <div className="absolute inset-0 bg-black/40"></div>
      
      <div className="relative z-10 w-full max-w-xs rounded-2xl border border-white/10 bg-black/70 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">GuardianSync</h2>
          <p className="text-[10px] text-teal-500 font-black tracking-[0.2em] uppercase mt-1">Tactical Login</p>
        </div>

        <div className="flex rounded-xl bg-gray-900/80 p-1 mb-8 border border-white/5">
          <button type="button" onClick={() => setRole("citizen")} className={getTabStyle("citizen")}>Citizen</button>
          <button type="button" onClick={() => setRole("officer")} className={getTabStyle("officer")}>Officer</button>
          <button type="button" onClick={() => setRole("admin")} className={getTabStyle("admin")}>Admin</button>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="text-[9px] font-black text-gray-500 uppercase ml-1 tracking-widest">Auth Email</label>
            <input type="email" required className={inputStyle} placeholder="ID@guardian.sync" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div>
            <label className="text-[9px] font-black text-gray-500 uppercase ml-1 tracking-widest">Secret Cipher</label>
            <input type="password" required className={inputStyle} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {(role === "officer" || role === "admin") && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-[9px] font-black text-teal-500 uppercase ml-1 tracking-widest">Authority Key</label>
              <input type="password" value={specialId} onChange={(e) => setSpecialId(e.target.value)} placeholder="Enter Access Key" className={`${inputStyle} border-teal-500/30`} />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full rounded-full bg-teal-600 py-3.5 text-xs font-black text-white uppercase tracking-widest hover:bg-teal-500 shadow-xl shadow-teal-900/20 transition-all disabled:bg-gray-800"
          >
            {loading ? "Decrypting..." : `Log In: ${role}`}
          </button>
        </form>

        <div className="mt-8 text-center text-[10px] font-bold uppercase text-gray-500 tracking-wider">
          Disconnected? <Link to="/register" className="text-teal-400 hover:underline">Request Access</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
import { useState } from "react"; // Fixed: Added missing import
import { Link } from "react-router-dom"; // Fixed: Added missing import
import { auth } from "../firebaseConfig"; 
import { sendPasswordResetEmail } from "firebase/auth";
import toast from "react-hot-toast"; // Integrated React Framework Notifications
import bgLogin from '../bg-login.jpg'; // Ensure correct path to your asset

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Firebase built-in method for password recovery
      await sendPasswordResetEmail(auth, email);
      
      // Professional React Toast notification
      toast.success(`Reset link dispatched to ${email}. Check your inbox.`, {
        duration: 5000,
        style: { background: '#064e3b', color: '#fff', border: '1px solid #059669' }
      });
      setEmail(""); 
    } catch (error) {
      console.error("Reset Error:", error);
      toast.error(`System Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- STYLE CONFIGURATION (FIXED AUTOFILL) ---
  const inputStyle = `
    block w-full rounded-lg border border-gray-600 bg-gray-900/60 py-2.5 pl-10 text-white placeholder-gray-400 
    focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm
    [&:-webkit-autofill]:shadow-[0_0_0_1000px_#111827_inset] 
    [&:-webkit-autofill]:[-webkit-text-fill-color:white]
    transition-all duration-200
  `;

  return (
    <div 
      className="flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat px-4 animate-fade-in"
      style={{ backgroundImage: `url(${bgLogin})` }} 
    >
      {/* HUD BOX: Matches Login Page Size */}
      <div className="w-full max-w-xs rounded-xl border border-white/10 bg-black/40 backdrop-blur-md p-6 shadow-2xl">
        
        {/* Header */}
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">
            Recovery HUD
          </h2>
          <p className="mt-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
            Enter registered ID to re-initialize credentials.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          
          {/* Email Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="h-4 w-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <input
              type="email"
              required
              className={inputStyle}
              placeholder="Email ID"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-full bg-teal-600 py-2.5 text-xs font-black uppercase text-white shadow-lg transition-all 
              ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-500 hover:shadow-teal-500/50'}`}
          >
            {loading ? "Transmitting..." : "Send Link"}
          </button>

          {/* Back to Login */}
          <div className="text-center text-[10px] font-bold uppercase text-gray-500 mt-4">
            Recall credentials? <Link to="/login" className="text-teal-400 hover:underline">Return to Login</Link>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
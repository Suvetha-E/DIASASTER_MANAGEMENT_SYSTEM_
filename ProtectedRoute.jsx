import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const ProtectedRoute = ({ children, allowedRole }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Fetch role from Firestore
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role);
          }
        } catch (error) {
          console.error("Authority Sync Failed:", error);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin"></div>
        <p className="text-teal-400 font-black text-xs uppercase tracking-widest">Verifying Authority</p>
      </div>
    );
  }

  // 1. If not logged in, go to login
  if (!user) return <Navigate to="/login" replace />;

  // 2. If role matches, grant access
  if (role === allowedRole) return children;

  // 3. Smart Redirection: If user is in the wrong place, send them to their correct HUD
  if (role === "ADMIN") return <Navigate to="/admin-dashboard" replace />;
  if (role === "RESPONDER") return <Navigate to="/officer-dashboard" replace />;
  if (role === "CITIZEN") return <Navigate to="/citizen-dashboard" replace />;

  // Default fallback if role is undefined or unrecognized
  return <Navigate to="/login" replace />;
};

export default ProtectedRoute;
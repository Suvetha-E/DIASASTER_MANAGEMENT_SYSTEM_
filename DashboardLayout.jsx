import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { db, auth } from "../firebaseConfig";
import { doc, onSnapshot, collection, query, where, limit, orderBy } from "firebase/firestore";
import { 
  LayoutDashboard, Activity, Users, 
  ClipboardList, Map as MapIcon, LogOut, Megaphone,
  Bell, LifeBuoy, Home, Heart, HelpCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [latestAlert, setLatestAlert] = useState(null);

  // 1. Auth & Profile Sync - Fetches user role and details from Firestore
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) { navigate("/login"); return; }
    
    const unsub = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists()) setUserData(docSnap.data());
    });
    return () => unsub();
  }, [navigate]);

  // 2. Real-time Emergency Broadcast Listener - Global Alert Ticker
  useEffect(() => {
    const q = query(
      collection(db, "alerts"), 
      where("verified", "==", true), 
      orderBy("timestamp", "desc"), 
      limit(1)
    );
    
    const unsubAlert = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const alertData = snapshot.docs[0].data();
        setLatestAlert(alertData);
        toast.error(`🚨 EMERGENCY: ${alertData.type} in ${alertData.location}`, {
          duration: 6000,
          position: "top-center",
          style: { 
            border: '1px solid #ef4444', 
            padding: '16px', 
            color: '#fff', 
            background: '#991b1b',
            fontWeight: 'bold'
          }
        });
      }
    });
    return () => unsubAlert();
  }, []);

  const userRole = userData?.role || "CITIZEN";

  // 3. Strategic Role-Based Navigation Logic
  const getMenuItems = () => {
    if (userRole === "ADMIN") {
      return [
        { name: 'Overview', path: '/admin-dashboard', icon: <LayoutDashboard size={18} /> },
        { name: 'Send Alert', path: '/global-alerts', icon: <Megaphone size={18} />, highlight: true },
        { name: 'Officer Activity', path: '/officer-activity', icon: <Activity size={18} />, badge: 4 },
        { name: 'Officers', path: '/officer-management', icon: <Users size={18} /> },
        { name: 'Tasks', path: '/admin-dispatch', icon: <ClipboardList size={18} /> },
        { name: 'Live Map', path: '/live-map', icon: <MapIcon size={18} /> },
      ];
    }
    
    if (userRole === "RESPONDER") {
      return [
        { name: 'My Tasks', path: '/officer-tasks', icon: <ClipboardList size={18} /> },
        { name: 'Send Alert', path: '/broadcast-alert', icon: <Megaphone size={18} />, highlight: true },
        { name: 'District Map', path: '/district-map', icon: <MapIcon size={18} /> },
        { name: 'Emergency Teams', path: '/officer-teams', icon: <Users size={18} /> },
        { name: 'Volunteers', path: '/volunteers-list', icon: <Users size={18} /> },
        { name: 'Rescue Operations', path: '/rescue-ops', icon: <Activity size={18} /> },
      ];
    }

    if (userRole === "CITIZEN") {
      return [
        { name: 'Live Alerts', path: '/citizen-dashboard', icon: <Bell size={18} />, badge: 3, highlight: true },
        { name: 'Request Rescue', path: '/request-rescue', icon: <LifeBuoy size={18} /> },
        { name: 'My Requests', path: '/my-requests', icon: <ClipboardList size={18} /> },
        { name: 'Hazard Map', path: '/live-map', icon: <MapIcon size={18} /> },
        { name: 'Safe Places', path: '/safe-zones', icon: <Home size={18} /> },
        { name: 'Volunteer', path: '/volunteer-signup', icon: <Heart size={18} /> },
        { name: 'Get Help', path: '/support', icon: <HelpCircle size={18} /> },
      ];
    }
    
    return [];
  };

  return (
    <div className="flex h-screen bg-[#0a0a0c] text-slate-200 overflow-hidden font-sans">
      
      {/* --- TACTICAL SIDEBAR --- */}
      <aside className="w-64 bg-[#0a0a0c] border-r border-white/5 flex flex-col p-6 shrink-0 shadow-2xl relative z-20">
        
        {/* Node Heading */}
        <div className="mb-10 px-2 border-b border-white/5 pb-6">
          <h1 className="text-white font-black tracking-widest text-xl uppercase italic">Command Center</h1>
          <p className="text-[9px] text-teal-500/80 font-black uppercase tracking-[0.3em] mt-2 italic">
            {userRole === "ADMIN" ? "Secure Administrator Node" : 
             userRole === "RESPONDER" ? "Operations Field Node" : "Civilian Safety Node"}
          </p>
        </div>

        {/* Dynamic Navigation */}
        <nav className="flex-1 space-y-2.5 custom-scrollbar overflow-y-auto">
          {getMenuItems().map((item) => (
            <NavLink 
              key={item.name} 
              to={item.path} 
              className={({ isActive }) => `
                flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group
                ${item.highlight ? 'bg-teal-900/10 border border-teal-500/20 hover:bg-teal-900/20' : ''}
                ${isActive 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/40 translate-x-1' 
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-100'}
              `}
            >
              <div className="flex items-center gap-3">
                <span className={item.highlight ? 'text-red-500' : 'opacity-70 group-hover:opacity-100 transition-opacity'}>
                    {item.icon}
                </span>
                <span className="text-[11px] font-black uppercase tracking-tight">{item.name}</span>
              </div>
              
              {item.badge && (
                <span className="bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/5 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.5)]">
                    {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Profile Details & Termination */}
        <div className="pt-6 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-3 px-4">
            <div className="h-9 w-9 bg-slate-800 rounded-xl flex items-center justify-center font-black text-xs text-white border border-white/5 shadow-inner">
              {userData?.full_name?.charAt(0) || "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-[11px] font-black text-slate-200 truncate w-32 uppercase tracking-wide">
                {userData?.full_name || "Authorized User"}
              </p>
              <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">{userRole}</p>
            </div>
          </div>

          <button 
            onClick={() => auth.signOut().then(() => navigate("/login"))} 
            className="flex items-center gap-4 px-4 py-2.5 group transition-all duration-300 w-full rounded-xl hover:bg-red-500/5"
          >
            <div className="text-slate-600 group-hover:text-red-500 transition-colors">
              <LogOut size={18} strokeWidth={2.5} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-600 group-hover:text-slate-200 transition-colors">
              Terminate Session
            </span>
          </button>
        </div>
      </aside>

      {/* --- CONTENT ENGINE --- */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        
        {/* Urgent Emergency Ticker */}
        {latestAlert && (
            <div className="bg-red-600 text-white py-3 px-6 text-center animate-pulse font-black text-[10px] tracking-[0.4em] shrink-0 border-b border-red-400 uppercase shadow-lg">
                ⚠️ SYSTEM ALERT: {latestAlert.type} DETECTED IN {latestAlert.location} ⚠️
            </div>
        )}
        
        <main className="flex-1 overflow-y-auto bg-[#0a0a0c] custom-scrollbar">
          <div className="max-w-[1600px] mx-auto p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
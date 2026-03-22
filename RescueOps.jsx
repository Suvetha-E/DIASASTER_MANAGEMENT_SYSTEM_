import React from "react";
import { Activity } from 'lucide-react';

const RescueOps = () => {
  return (
    <div className="p-8 flex flex-col items-center justify-center h-[60vh] text-center">
      <Activity size={48} className="text-purple-500 mb-4 animate-pulse" />
      <h2 className="text-white font-black uppercase italic text-2xl">Rescue Operations Feed</h2>
      <p className="text-slate-500 text-sm mt-2">Initializing real-time tactical overview...</p>
    </div>
  );
};

export default RescueOps;
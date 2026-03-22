import React from "react";
import { Home, Users, MapPin, CheckCircle, AlertTriangle } from "lucide-react";

const SafeZones = () => {
  const zones = [
    { id: 1, name: "Medavakkam Relief Center", type: "Shelter", capacity: "85%", status: "NEAR CAPACITY", lat: 12.924, lng: 80.194 },
    { id: 2, name: "Tambaram Govt Hospital", type: "Medical", capacity: "40%", status: "AVAILABLE", lat: 12.924, lng: 80.114 },
    { id: 3, name: "Ponmar Safe Shelter", type: "Shelter", capacity: "15%", status: "AVAILABLE", lat: 12.873, lng: 80.178 }
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
      <header>
        <h1 className="text-2xl font-black text-white uppercase italic tracking-tighter">Safe Zones & Relief</h1>
        <p className="text-[10px] text-teal-500 font-bold uppercase tracking-[0.2em] mt-1">Verified Secure Locations</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {zones.map((zone) => (
          <div key={zone.id} className="bg-[#121218] border border-white/5 rounded-[2.5rem] p-8 space-y-6 hover:border-teal-500/30 transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start relative z-10">
              <div className={`p-3 rounded-2xl ${zone.status === "AVAILABLE" ? 'bg-teal-500/10 text-teal-400' : 'bg-orange-500/10 text-orange-400'}`}>
                <Home size={24} />
              </div>
              <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter ${zone.status === "AVAILABLE" ? 'bg-teal-500 text-white' : 'bg-orange-500 text-white'}`}>
                {zone.status}
              </span>
            </div>

            <div className="relative z-10">
              <h3 className="text-xl font-bold text-white leading-tight">{zone.name}</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{zone.type} Facility</p>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                <span>Current Occupancy</span>
                <span>{zone.capacity}</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${parseInt(zone.capacity) > 80 ? 'bg-orange-500' : 'bg-teal-500'}`} 
                  style={{ width: zone.capacity }}
                />
              </div>
            </div>

            <button 
              onClick={() => window.open(`https://www.google.com/maps?q=${zone.lat},${zone.lng}`)}
              className="w-full bg-white/5 hover:bg-white/10 py-4 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest transition-all border border-white/5 flex items-center justify-center gap-2"
            >
              <MapPin size={14} /> Get Directions
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SafeZones;
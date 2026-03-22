import React from "react";
import { Phone, ShieldCheck, HeartPulse, Flame, LifeBuoy, Info } from "lucide-react";

const Support = () => {
  const hotlines = [
    { title: "National Emergency", number: "112", icon: <ShieldCheck className="text-blue-500" />, desc: "Police, Fire, and Ambulance" },
    { title: "Medical / Ambulance", number: "108", icon: <HeartPulse className="text-red-500" />, desc: "Rapid medical response" },
    { title: "Fire Department", number: "101", icon: <Flame className="text-orange-500" />, desc: "Fire and rescue services" },
    { title: "Disaster Management", number: "1070", icon: <LifeBuoy className="text-teal-500" />, desc: "State level emergency ops" },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="border-b border-white/5 pb-6">
        <h1 className="text-2xl font-black text-white uppercase italic tracking-tighter">Emergency Support</h1>
        <p className="text-[10px] text-teal-500 font-bold uppercase tracking-[0.2em] mt-1">Direct Tactical Hotlines</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {hotlines.map((item, idx) => (
          <div key={idx} className="bg-[#121218] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between group hover:border-teal-500/30 transition-all shadow-xl">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center">
                {item.icon}
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-tight">{item.title}</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase">{item.desc}</p>
              </div>
            </div>
            <a 
              href={`tel:${item.number}`}
              className="bg-teal-600/10 hover:bg-teal-600 text-teal-400 hover:text-white px-5 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 border border-teal-500/20"
            >
              <Phone size={14} /> {item.number}
            </a>
          </div>
        ))}
      </div>

      <div className="bg-blue-600/5 border border-blue-500/20 p-8 rounded-[2.5rem] flex items-start gap-4">
        <Info className="text-blue-500 shrink-0" size={24} />
        <div className="space-y-2">
          <h4 className="text-white font-black uppercase text-xs">Standard Operating Procedure</h4>
          <p className="text-xs text-slate-400 leading-relaxed italic">
            "When placing an emergency call, remain calm. State your location, the nature of the emergency, and the number of people affected. Do not hang up until instructed by the operator."
          </p>
        </div>
      </div>
    </div>
  );
};

export default Support;
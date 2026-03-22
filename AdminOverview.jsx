import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { MapContainer, TileLayer } from 'react-leaflet';

const AdminOverview = () => {
  const [stats, setStats] = useState({ officers: 4, volunteers: 2, teams: 18, rescueReq: 2, dangerAreas: 14, activeTasks: 2 });
  const [alerts, setAlerts] = useState([]);
  const [tasks, setTasks] = useState([]);

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 p-4 lg:p-8 space-y-6">

      {/* HEADER: HUD Branding */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Overview</h1>
          <p className="text-[10px] text-slate-500 uppercase font-bold">Admin Command Center</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-slate-800/50 px-4 py-2 rounded-lg text-[10px] font-bold border border-white/5">Refresh</button>
          <div className="bg-red-500/20 border border-red-500/50 px-4 py-2 rounded-lg flex items-center gap-2">
            <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] text-red-500 font-black uppercase tracking-widest">{stats.dangerAreas} Danger Zones</span>
          </div>
        </div>
      </div>

      {/* 6-COLUMN METRIC GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard label="Officers" val={stats.officers} color="bg-blue-600/20 border-blue-500/50" text="text-blue-400" />
        <MetricCard label="Volunteers" val={stats.volunteers} color="bg-purple-600/20 border-purple-500/50" text="text-purple-400" />
        <MetricCard label="Teams" val={stats.teams} color="bg-teal-600/20 border-teal-500/50" text="text-teal-400" />
        <MetricCard label="Rescue Req." val={stats.rescueReq} color="bg-orange-600/20 border-orange-500/50" text="text-orange-400" />
        <MetricCard label="Danger Areas" val={stats.dangerAreas} color="bg-red-600/20 border-red-500/50" text="text-red-400" />
        <MetricCard label="Active Tasks" val={stats.activeTasks} color="bg-emerald-600/20 border-emerald-500/50" text="text-emerald-400" />
      </div>

      {/* MIDDLE SECTION: MAP & ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#121218] rounded-3xl border border-white/5 overflow-hidden h-[400px] relative">
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: "100%", filter: "invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)" }}>
             <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </MapContainer>
          <div className="absolute top-4 left-4 z-[1000] bg-black/80 p-2 rounded-lg text-[10px] font-bold">Live Danger Map</div>
        </div>

        <div className="lg:col-span-5 bg-[#121218] rounded-3xl border border-white/5 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">🔔 Recent Alerts</h3>
            <span className="text-[10px] text-teal-500 font-bold cursor-pointer">View All →</span>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-[300px]">
            {/* ALERT CARDS */}
            <AlertItem type="Flood" location="Bengaluru Rural" time="5h ago" />
            <AlertItem type="Floods" location="Mumbai City" time="12h ago" />
            <AlertItem type="URGENT: Rescue Needed" location="Bengaluru Urban" time="1d ago" isCritical />
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: RECENT TASKS */}
      <div className="bg-[#121218] rounded-3xl border border-white/5 p-6">
         <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">📋 Recent Tasks</h3>
            <span className="text-[10px] text-teal-500 font-bold cursor-pointer">View All →</span>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TaskItem type="Floods" status="COMPLETED" level="HIGH" location="Darshan B" />
            <TaskItem type="Flood" status="IN_PROGRESS" level="CRITICAL" location="Harshada" />
            <TaskItem type="Floods" status="IN_PROGRESS" level="CRITICAL" location="Manu" />
         </div>
      </div>
    </div>
  );
};

// HELPER COMPONENTS
const MetricCard = ({ label, val, color, text }) => (
  <div className={`p-6 rounded-2xl border ${color} flex flex-col items-center justify-center transition-all hover:scale-105`}>
    <p className={`text-4xl font-black ${text}`}>{val}</p>
    <p className="text-[10px] font-bold text-slate-500 uppercase mt-1 tracking-tighter">{label}</p>
  </div>
);

const AlertItem = ({ type, location, time, isCritical }) => (
  <div className={`p-4 rounded-xl bg-slate-900/50 border-l-4 ${isCritical ? 'border-red-500 bg-red-500/5' : 'border-blue-500'} flex justify-between items-center`}>
    <div>
      <p className="text-xs font-black">{type}</p>
      <p className="text-[9px] text-slate-500 uppercase">{location}</p>
    </div>
    <span className="text-[9px] text-slate-600 italic">{time}</span>
  </div>
);

const TaskItem = ({ type, status, level, location }) => (
  <div className="bg-slate-900/30 p-5 rounded-2xl border border-white/5 flex justify-between items-center">
    <div>
      <p className="text-sm font-bold">{type}</p>
      <div className="flex items-center gap-2 mt-2">
        <span className={`text-[8px] font-black px-2 py-0.5 rounded ${level === 'CRITICAL' ? 'bg-red-500' : 'bg-orange-500'} text-white`}>{level}</span>
        <span className="text-[9px] text-slate-500 font-bold">{location}</span>
      </div>
    </div>
    <span className={`text-[8px] font-black px-3 py-1 rounded-lg ${status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-500/20 text-blue-500'}`}>{status}</span>
  </div>
);

export default AdminOverview;
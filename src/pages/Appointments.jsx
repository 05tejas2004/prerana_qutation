const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Plus, Trash2, CalendarDays, Clock, Users, Phone, X, CheckCircle } from "lucide-react";

const TYPES = ["Meeting", "Call", "Site Visit", "Follow-up"];
const typeColor = {
  Meeting: "bg-blue-100 text-blue-700",
  Call: "bg-cyan-100 text-cyan-700",
  "Site Visit": "bg-amber-100 text-amber-700",
  "Follow-up": "bg-violet-100 text-violet-700",
};
const statusColor = {
  Scheduled: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function Appointments() {
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newAppt, setNewAppt] = useState({ title: "", description: "", date: new Date().toISOString().split("T")[0], time: "10:00", type: "Meeting", client_name: "", client_phone: "" });

  const load = () => {
    setLoading(true);
    db.entities.Appointment.list("-date", 200).then(data => {
      setAppts(data);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newAppt.title || !newAppt.date) return;
    await db.entities.Appointment.create(newAppt);
    setNewAppt({ title: "", description: "", date: new Date().toISOString().split("T")[0], time: "10:00", type: "Meeting", client_name: "", client_phone: "" });
    setShowAdd(false);
    load();
  };

  const updateStatus = async (id, status) => {
    await db.entities.Appointment.update(id, { status });
    load();
  };

  const handleDelete = async (id) => {
    await db.entities.Appointment.delete(id);
    load();
  };

  const filtered = filter === "All" ? appts : appts.filter(a => a.status === filter);

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">📅 Appointments</h1>
          <p className="text-sm text-white/60 mt-0.5">Meetings, calls & site visits</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
          <Plus size={16} /> Schedule
        </button>
      </div>

      <div className="px-6 py-6">
        <div className="flex gap-2 flex-wrap mb-4">
          {["All", "Scheduled", "Completed", "Cancelled"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${filter === s ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
         filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <CalendarDays size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No appointments found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(a => (
              <div key={a.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
                {/* Date block */}
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] flex flex-col items-center justify-center text-white shrink-0">
                  <span className="text-[10px] uppercase font-medium opacity-70">{a.date ? new Date(a.date).toLocaleString("en-IN", { month: "short" }) : "—"}</span>
                  <span className="text-xl font-bold">{a.date ? new Date(a.date).getDate() : "—"}</span>
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-800">{a.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[a.type] || "bg-gray-100 text-gray-600"}`}>{a.type}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[a.status]}`}>{a.status}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                    {a.time && <span className="flex items-center gap-1"><Clock size={11} /> {a.time}</span>}
                    {a.client_name && <span className="flex items-center gap-1"><Users size={11} /> {a.client_name}</span>}
                    {a.client_phone && <span className="flex items-center gap-1"><Phone size={11} /> {a.client_phone}</span>}
                  </div>
                  {a.description && <p className="text-xs text-gray-500 mt-1">{a.description}</p>}
                </div>
                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {a.status === "Scheduled" && (
                    <button onClick={() => updateStatus(a.id, "Completed")} className="p-2 rounded-lg hover:bg-green-50 text-green-600" title="Mark completed">
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <button onClick={() => handleDelete(a.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-400"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">Schedule Appointment</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Title *" value={newAppt.title} onChange={e => setNewAppt({...newAppt, title: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <div className="grid grid-cols-3 gap-3">
                <input type="date" value={newAppt.date} onChange={e => setNewAppt({...newAppt, date: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
                <input type="time" value={newAppt.time} onChange={e => setNewAppt({...newAppt, time: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
                <select value={newAppt.type} onChange={e => setNewAppt({...newAppt, type: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none">
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Client name" value={newAppt.client_name} onChange={e => setNewAppt({...newAppt, client_name: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
                <input placeholder="Client phone" value={newAppt.client_phone} onChange={e => setNewAppt({...newAppt, client_phone: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              </div>
              <textarea placeholder="Description" value={newAppt.description} onChange={e => setNewAppt({...newAppt, description: e.target.value})} rows={2} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none resize-none" />
            </div>
            <button onClick={handleAdd} className="mt-4 w-full py-2.5 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22] transition-colors">Save Appointment</button>
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useState } from "react";
import { Bell, Check, Trash2, Settings as SettingsIcon } from "lucide-react";

const SAMPLE_NOTIFS = [
  { id: 1, title: "New quotation accepted", desc: "Client Ramesh Kumar accepted quotation PTS-20260702-234", time: "5 min ago", type: "quotation", read: false },
  { id: 2, title: "New lead from Property Hub", desc: "Someone viewed a property in Bangalore", time: "1 hour ago", type: "property", read: false },
  { id: 3, title: "Payment received", desc: "₹45,000 received from TechCorp Solutions", time: "3 hours ago", type: "payment", read: false },
  { id: 4, title: "Appointment reminder", desc: "Meeting with Priya Sharma tomorrow at 10:00 AM", time: "5 hours ago", type: "appointment", read: true },
  { id: 5, title: "Franchise application", desc: "New franchise enquiry for Domino's", time: "1 day ago", type: "franchise", read: true },
];

const typeColor = {
  quotation: "bg-blue-50 text-blue-600",
  property: "bg-cyan-50 text-cyan-600",
  payment: "bg-green-50 text-green-600",
  appointment: "bg-amber-50 text-amber-600",
  franchise: "bg-violet-50 text-violet-600",
};

export default function Notifications() {
  const [notifs, setNotifs] = useState(SAMPLE_NOTIFS);
  const [filter, setFilter] = useState("All");

  const filtered = filter === "Unread" ? notifs.filter(n => !n.read) : notifs;
  const unread = notifs.filter(n => !n.read).length;

  const markRead = (id) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const remove = (id) => setNotifs(prev => prev.filter(n => n.id !== id));

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">🔔 Notifications</h1>
          <p className="text-sm text-white/60 mt-0.5">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium border border-white/10 transition-colors">
          <Check size={15} /> Mark all read
        </button>
      </div>

      <div className="px-6 py-6">
        <div className="flex gap-2 mb-4">
          {["All", "Unread"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${filter === f ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>{f}</button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Bell size={40} className="mx-auto mb-3 text-gray-200" />
              <p>No notifications</p>
            </div>
          ) : filtered.map(n => (
            <div key={n.id} className={`flex items-start gap-3 px-6 py-4 hover:bg-gray-50 transition-colors ${!n.read ? "bg-blue-50/30" : ""}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${typeColor[n.type]}`}>
                <Bell size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-800">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#c9a227] shrink-0" />}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{n.desc}</p>
                <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                {!n.read && <button onClick={() => markRead(n.id)} className="p-1.5 rounded hover:bg-green-50 text-green-500" title="Mark read"><Check size={15} /></button>}
                <button onClick={() => remove(n.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400" title="Dismiss"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
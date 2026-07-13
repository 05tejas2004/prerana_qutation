const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Plus, Trash2, Users, Phone, Mail, Building2, X, ChevronDown } from "lucide-react";

const SOURCES = ["Quotation", "Property", "Franchise", "Consultancy", "Referral", "Other"];
const STATUSES = ["New", "Contacted", "Qualified", "Converted", "Lost"];

const statusColor = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Qualified: "bg-violet-100 text-violet-700",
  Converted: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

export default function CRM() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newLead, setNewLead] = useState({ name: "", email: "", phone: "", company: "", source: "Quotation", notes: "", value: 0 });

  const load = () => {
    setLoading(true);
    db.entities.CRMLead.list("-created_date", 200).then(data => {
      setLeads(data);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newLead.name) return;
    await db.entities.CRMLead.create({ ...newLead, value: parseFloat(newLead.value) || 0 });
    setNewLead({ name: "", email: "", phone: "", company: "", source: "Quotation", notes: "", value: 0 });
    setShowAdd(false);
    load();
  };

  const updateStatus = async (id, status) => {
    await db.entities.CRMLead.update(id, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    await db.entities.CRMLead.delete(id);
    load();
  };

  const filtered = filter === "All" ? leads : leads.filter(l => l.status === filter);
  const totalValue = leads.reduce((s, l) => s + (l.value || 0), 0);
  const converted = leads.filter(l => l.status === "Converted").length;

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">👥 CRM</h1>
          <p className="text-sm text-white/60 mt-0.5">Lead management & sales pipeline</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
          <Plus size={16} /> Add Lead
        </button>
      </div>

      <div className="px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Leads", value: leads.length, color: "text-[#0a3d2e]" },
            { label: "Pipeline Value", value: `₹${totalValue.toLocaleString("en-IN")}`, color: "text-[#c9a227]" },
            { label: "Converted", value: converted, color: "text-green-600" },
            { label: "New This Week", value: leads.filter(l => l.status === "New").length, color: "text-blue-600" },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{loading ? "—" : s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap mb-4">
          {["All", ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${filter === s ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}>
              {s} {s !== "All" && `(${leads.filter(l => l.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
           filtered.length === 0 ? <div className="p-8 text-center text-gray-400"><Users size={32} className="mx-auto mb-2 text-gray-200" />No leads found</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Company</th>
                    <th className="px-4 py-3 text-left">Source</th>
                    <th className="px-4 py-3 text-left">Contact</th>
                    <th className="px-4 py-3 text-right">Value</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(l => (
                    <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{l.name}</td>
                      <td className="px-4 py-3 text-gray-500">{l.company || "—"}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{l.source}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          {l.phone && <span className="flex items-center gap-1"><Phone size={11} /> {l.phone}</span>}
                          {l.email && <span className="flex items-center gap-1"><Mail size={11} /> {l.email}</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#0a3d2e]">{l.value > 0 ? `₹${l.value.toLocaleString("en-IN")}` : "—"}</td>
                      <td className="px-4 py-3">
                        <div className="relative inline-block">
                          <select value={l.status} onChange={e => updateStatus(l.id, e.target.value)}
                            className={`appearance-none px-2.5 py-1 pr-7 rounded-full text-xs font-medium border-0 cursor-pointer ${statusColor[l.status]}`}>
                            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => handleDelete(l.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add lead modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">Add New Lead</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Name *" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <input placeholder="Company" value={newLead.company} onChange={e => setNewLead({...newLead, company: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <input placeholder="Phone" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <input placeholder="Email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <select value={newLead.source} onChange={e => setNewLead({...newLead, source: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none">
                {SOURCES.map(s => <option key={s}>{s}</option>)}
              </select>
              <input type="number" placeholder="Value (₹)" value={newLead.value} onChange={e => setNewLead({...newLead, value: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <textarea placeholder="Notes" value={newLead.notes} onChange={e => setNewLead({...newLead, notes: e.target.value})} rows={2} className="col-span-2 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20 resize-none" />
            </div>
            <button onClick={handleAdd} className="mt-4 w-full py-2.5 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22] transition-colors">Save Lead</button>
          </div>
        </div>
      )}
    </div>
  );
}
const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Plus, Trash2, Lightbulb, Phone, Mail, X, ArrowRight, CheckCircle } from "lucide-react";

const CATEGORIES = ["Restaurant", "Hotel", "Cafe", "Bakery", "Courier & Logistics", "Medical Store", "Salon", "Gym", "Retail", "Supermarket", "Construction", "Manufacturing", "Agriculture", "Solar & EV", "IT Company", "Digital Marketing", "Education", "Healthcare", "Import Export", "Other"];
const STATUSES = ["New", "In Progress", "Completed", "On Hold"];
const statusColor = {
  New: "bg-blue-100 text-blue-700",
  "In Progress": "bg-amber-100 text-amber-700",
  Completed: "bg-green-100 text-green-700",
  "On Hold": "bg-gray-100 text-gray-600",
};

export default function BusinessConsultancy() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newReq, setNewReq] = useState({ client_name: "", phone: "", email: "", business_type: "Restaurant", notes: "", status: "New" });

  const load = () => {
    setLoading(true);
    db.entities.CRMLead.filter({ source: "Consultancy" }).then(data => {
      setRequests(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newReq.client_name) return;
    await db.entities.CRMLead.create({
      name: newReq.client_name, phone: newReq.phone, email: newReq.email,
      source: "Consultancy", status: "New", notes: `Business: ${newReq.business_type}\n${newReq.notes}`
    });
    setNewReq({ client_name: "", phone: "", email: "", business_type: "Restaurant", notes: "", status: "New" });
    setShowAdd(false);
    load();
  };

  const updateStatus = async (id, status) => {
    await db.entities.CRMLead.update(id, { status });
    load();
  };

  const handleDelete = async (id) => {
    await db.entities.CRMLead.delete(id);
    load();
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">💡 Business Consultancy</h1>
          <p className="text-sm text-white/60 mt-0.5">Manage consultancy requests & business setups</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
          <Plus size={16} /> New Request
        </button>
      </div>

      <div className="px-6 py-6">
        {/* Process steps */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            {["Consultation", "Select Business", "Documentation", "Registration", "Setup", "Launch", "Post-Launch"].map((step, i) => (
              <React.Fragment key={i}>
                <div className="px-3 py-2 bg-gray-50 rounded-lg text-xs font-medium text-gray-600">{step}</div>
                {i < 6 && <ArrowRight size={14} className="text-gray-300" />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Requests list */}
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
         requests.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Lightbulb size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No consultancy requests yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map(r => (
              <div key={r.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{r.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                      {r.phone && <span className="flex items-center gap-1"><Phone size={10} /> {r.phone}</span>}
                      {r.email && <span className="flex items-center gap-1"><Mail size={10} /> {r.email}</span>}
                    </div>
                  </div>
                  <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${statusColor[r.status] || "bg-gray-100 text-gray-600"}`}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                {r.notes && <p className="text-xs text-gray-500 whitespace-pre-line mb-3">{r.notes}</p>}
                <div className="flex justify-end">
                  <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400"><Trash2 size={14} /></button>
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
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">New Consultancy Request</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-400"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Client name *" value={newReq.client_name} onChange={e => setNewReq({...newReq, client_name: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Phone" value={newReq.phone} onChange={e => setNewReq({...newReq, phone: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
                <input placeholder="Email" value={newReq.email} onChange={e => setNewReq({...newReq, email: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              </div>
              <select value={newReq.business_type} onChange={e => setNewReq({...newReq, business_type: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <textarea placeholder="Notes / requirements" value={newReq.notes} onChange={e => setNewReq({...newReq, notes: e.target.value})} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none resize-none" />
            </div>
            <button onClick={handleAdd} className="mt-4 w-full py-2.5 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Submit Request</button>
          </div>
        </div>
      )}
    </div>
  );
}
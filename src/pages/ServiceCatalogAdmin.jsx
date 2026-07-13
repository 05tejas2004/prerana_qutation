const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Link } from "react-router-dom";
import { PlusCircle, Pencil, Trash2, Check, X, ArrowLeft, Package } from "lucide-react";

const CATEGORIES = ["Hardware", "Software", "AMC", "Networking", "Security", "Support", "Other"];
const UNITS = ["Nos", "Set", "Lot", "Month", "Year", "Visit", "License", "Unit"];

const CATEGORY_COLORS = {
  Hardware: "bg-blue-100 text-blue-700",
  Software: "bg-purple-100 text-purple-700",
  AMC: "bg-amber-100 text-amber-700",
  Networking: "bg-cyan-100 text-cyan-700",
  Security: "bg-red-100 text-red-700",
  Support: "bg-green-100 text-green-700",
  Other: "bg-gray-100 text-gray-600",
};

const emptyItem = { name: "", category: "Hardware", description: "", unit: "Nos", rate: 0, tax_rate: 18, active: true };

export default function ServiceCatalogAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState({ ...emptyItem });
  const [filterCat, setFilterCat] = useState("All");

  const load = async () => {
    setLoading(true);
    const data = await db.entities.ServiceCatalog.list("name", 200);
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newForm.name || !newForm.rate) return;
    await db.entities.ServiceCatalog.create({ ...newForm, rate: parseFloat(newForm.rate), tax_rate: parseFloat(newForm.tax_rate) });
    setAdding(false);
    setNewForm({ ...emptyItem });
    load();
  };

  const startEdit = (item) => { setEditingId(item.id); setEditForm({ ...item }); };
  const cancelEdit = () => setEditingId(null);

  const saveEdit = async () => {
    await db.entities.ServiceCatalog.update(editingId, { ...editForm, rate: parseFloat(editForm.rate), tax_rate: parseFloat(editForm.tax_rate) });
    setEditingId(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service item?")) return;
    await db.entities.ServiceCatalog.delete(id);
    load();
  };

  const toggleActive = async (item) => {
    await db.entities.ServiceCatalog.update(item.id, { active: !item.active });
    load();
  };

  const filtered = filterCat === "All" ? items : items.filter(i => i.category === filterCat);

  const ef = (key) => ({ value: editForm[key] ?? "", onChange: e => setEditForm(p => ({ ...p, [key]: e.target.value })) });
  const nf = (key) => ({ value: newForm[key] ?? "", onChange: e => setNewForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">⚙️ Price Catalog</h1>
          <p className="text-sm text-white/60 mt-0.5">Admin — manage service prices & catalog</p>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="flex items-center gap-1 px-3 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10"><ArrowLeft size={15} /> Dashboard</Link>
          <button onClick={() => { setAdding(true); setEditingId(null); }} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold">
            <PlusCircle size={16} /> Add Service
          </button>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {["All", ...CATEGORIES.slice(0, 3)].map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`rounded-xl p-4 text-left border-2 transition-all ${filterCat === cat ? "border-[#1a2f6e] bg-blue-50" : "border-transparent bg-white hover:border-gray-200"}`}>
              <div className="text-2xl font-bold text-[#0a3d2e]">{cat === "All" ? items.length : items.filter(i => i.category === cat).length}</div>
              <div className="text-xs text-gray-500 mt-1">{cat === "All" ? "All Services" : cat}</div>
            </button>
          ))}
        </div>

        {/* Category filter pills */}
        <div className="flex gap-2 flex-wrap mb-4">
          {["All", ...CATEGORIES].map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${filterCat === cat ? "bg-[#0a3d2e] text-white border-[#1a2f6e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Add new row */}
          {adding && (
            <div className="border-b-2 border-[#1a2f6e] bg-blue-50 p-4">
              <div className="text-xs font-semibold text-[#0a3d2e] uppercase mb-3">New Service Item</div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Service Name *</label>
                  <input {...nf("name")} placeholder="e.g. Dell Desktop i5" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Category</label>
                  <select {...nf("category")} className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none bg-white">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Unit</label>
                  <select {...nf("unit")} className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none bg-white">
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Rate (₹) *</label>
                  <input type="number" {...nf("rate")} placeholder="0" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">GST (%)</label>
                  <input type="number" {...nf("tax_rate")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-xs text-gray-500 mb-1">Description (optional)</label>
                <input {...nf("description")} placeholder="Short description shown on quotation" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={handleAdd} className="flex items-center gap-1 px-4 py-2 bg-[#0a3d2e] text-white rounded-lg text-sm font-medium hover:bg-[#072e22]"><Check size={14} /> Save Item</button>
                <button onClick={() => setAdding(false)} className="flex items-center gap-1 px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50"><X size={14} /> Cancel</button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading catalog...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Package size={40} className="mx-auto mb-3 text-gray-200" />
              <p>No services yet. Add your first service item above.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Service Name</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-center">Unit</th>
                  <th className="px-4 py-3 text-right">Rate (₹)</th>
                  <th className="px-4 py-3 text-center">GST %</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(item => (
                  editingId === item.id ? (
                    <tr key={item.id} className="bg-amber-50">
                      <td className="px-3 py-2"><input {...ef("name")} className="w-full border border-amber-300 rounded px-2 py-1.5 text-sm focus:outline-none" /></td>
                      <td className="px-3 py-2">
                        <select {...ef("category")} className="w-full border border-amber-300 rounded px-1 py-1.5 text-sm bg-white focus:outline-none">
                          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2"><input {...ef("description")} className="w-full border border-amber-300 rounded px-2 py-1.5 text-sm focus:outline-none" /></td>
                      <td className="px-3 py-2">
                        <select {...ef("unit")} className="w-full border border-amber-300 rounded px-1 py-1.5 text-sm bg-white focus:outline-none">
                          {UNITS.map(u => <option key={u}>{u}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2"><input type="number" {...ef("rate")} className="w-full border border-amber-300 rounded px-2 py-1.5 text-sm text-right focus:outline-none" /></td>
                      <td className="px-3 py-2"><input type="number" {...ef("tax_rate")} className="w-20 border border-amber-300 rounded px-2 py-1.5 text-sm text-center focus:outline-none" /></td>
                      <td className="px-3 py-2 text-center">—</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 justify-center">
                          <button onClick={saveEdit} className="p-1.5 rounded bg-green-100 text-green-700 hover:bg-green-200"><Check size={14} /></button>
                          <button onClick={cancelEdit} className="p-1.5 rounded bg-gray-100 text-gray-500 hover:bg-gray-200"><X size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr key={item.id} className={`hover:bg-gray-50 transition-colors ${!item.active ? "opacity-50" : ""}`}>
                      <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}`}>{item.category}</span></td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{item.description || "—"}</td>
                      <td className="px-4 py-3 text-center text-gray-500">{item.unit}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#0a3d2e]">₹{(item.rate || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3 text-center text-gray-500">{item.tax_rate}%</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => toggleActive(item)} className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {item.active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 justify-center">
                          <button onClick={() => startEdit(item)} className="p-1.5 rounded hover:bg-amber-50 text-[#c9a227]"><Pencil size={14} /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
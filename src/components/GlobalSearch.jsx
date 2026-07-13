const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Search, X, Users, FileText, Building2, Package, Truck, Briefcase, ArrowRight } from "lucide-react";

export default function GlobalSearch({ onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const search = async (q) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    const lower = q.toLowerCase();
    const fetches = [
      { type: "Quotations", icon: FileText, path: (id) => `/quotations/${id}`, entity: "Quotation", filter: (item) => item.client_name?.toLowerCase().includes(lower) || item.quotation_number?.toLowerCase().includes(lower) },
      { type: "Properties", icon: Building2, path: (id) => `/properties/${id}`, entity: "Property", filter: (item) => item.title?.toLowerCase().includes(lower) || item.village?.toLowerCase().includes(lower) },
      { type: "Leads", icon: Users, path: () => `/crm`, entity: "CRMLead", filter: (item) => item.name?.toLowerCase().includes(lower) || item.company?.toLowerCase().includes(lower) },
      { type: "Materials", icon: Package, path: (id) => `/marketplace/${id}`, entity: "RawMaterial", filter: (item) => item.product_name?.toLowerCase().includes(lower) },
    ];

    if (isAdmin) {
      fetches.push(
        { type: "Projects", icon: Briefcase, path: (id) => `/projects/${id}`, entity: "Project", filter: (item) => item.project_name?.toLowerCase().includes(lower) || item.client_name?.toLowerCase().includes(lower) },
        { type: "Cargo Loads", icon: Truck, path: (id) => `/cargo/loads/${id}`, entity: "SharedLoad", filter: (item) => item.current_location?.toLowerCase().includes(lower) || item.destination?.toLowerCase().includes(lower) },
      );
    }

    try {
      const settled = await Promise.all(
        fetches.map(async (f) => {
          try {
            const items = await db.entities[f.entity].list("-created_date", 50);
            return items.filter(f.filter).slice(0, 5).map((item) => ({
              ...f,
              id: item.id,
              title: item.client_name || item.title || item.name || item.product_name || item.project_name || item.current_location,
              subtitle: f.type,
            }));
          } catch { return []; }
        })
      );
      setResults(settled.flat());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSelect = (r) => {
    navigate(r.path(r.id));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <Search size={20} className="text-gray-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
            placeholder="Search projects, quotations, properties, leads, cargo..."
            className="flex-1 outline-none text-sm text-gray-700 placeholder:text-gray-400 bg-transparent"
          />
          {loading && <div className="w-4 h-4 border-2 border-gray-200 border-t-[#c9a227] rounded-full animate-spin" />}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto">
          {results.length === 0 && query.length >= 2 && !loading && (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">No results found for "{query}"</div>
          )}
          {results.length === 0 && query.length < 2 && (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">Start typing to search across the entire platform</div>
          )}
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r)}
              className="w-full flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors text-left"
            >
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                <r.icon size={14} className="text-gray-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{r.title}</p>
                <p className="text-xs text-gray-400">{r.subtitle}</p>
              </div>
              <ArrowRight size={14} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
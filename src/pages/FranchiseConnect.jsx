const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Search, Handshake, IndianRupee, TrendingUp, Star } from "lucide-react";

export default function FranchiseConnect() {
  const [franchises, setFranchises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  useEffect(() => {
    db.entities.Franchise.list("company_name", 200).then(data => {
      setFranchises(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const categories = ["All", ...Array.from(new Set(franchises.map(f => f.category).filter(Boolean)))];
  const filtered = franchises.filter(f => {
    const matchSearch = !search || f.company_name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || f.category === filterCat;
    return matchSearch && matchCat && f.status !== "Inactive";
  });

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">🤝 Franchise Connectivity</h1>
        <p className="text-sm text-white/60 mt-1">Explore franchise opportunities with top brands</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        {/* Search */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search franchises..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20 bg-white" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.slice(0, 8).map(c => (
              <button key={c} onClick={() => setFilterCat(c)}
                className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${filterCat === c ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 h-64 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Handshake size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No franchises found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(f => (
              <Link key={f.id} to={`/franchises/${f.id}`}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] flex items-center justify-center text-white font-bold text-lg shrink-0">
                      {f.company_name?.charAt(0) || "F"}
                    </div>
                    {f.featured && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 rounded-full text-[10px] font-medium text-[#c9a227]">
                        <Star size={10} fill="currentColor" /> Featured
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-800">{f.company_name}</h3>
                  <p className="text-xs text-gray-400 mb-3">{f.category}</p>
                  {f.description && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{f.description}</p>}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase">Investment</p>
                      <p className="text-sm font-bold text-[#0a3d2e]">₹{f.investment_required ? f.investment_required.toLocaleString("en-IN") : "—"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase">ROI</p>
                      <p className="text-sm font-bold text-[#c9a227]">{f.expected_roi || "—"}</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
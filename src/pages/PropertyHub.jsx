const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Building2, MapPin, IndianRupee, Lock, Search, Home, Tag, ArrowRight, CheckCircle } from "lucide-react";

const TYPE_COLORS = {
  Residential: "bg-blue-100 text-blue-700",
  Commercial: "bg-purple-100 text-purple-700",
  Agricultural: "bg-green-100 text-green-700",
  Industrial: "bg-orange-100 text-orange-700",
};

export default function PropertyHub() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [mode, setMode] = useState(null); // null = choice, "buy" = browse, "sell" = redirect

  useEffect(() => {
    if (mode === "buy") {
      db.entities.Property.list("-created_date", 100).then(data => {
        setProperties(data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [mode]);

  // If user selects "Sell", redirect to sell page
  if (mode === "sell") {
    return null; // Will be handled by navigation
  }

  // Choice screen
  if (!mode) {
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-br from-[#0a3d2e] via-[#0d4f3c] to-[#0a3d2e] px-6 py-12 text-center">
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-white">🏡 Property Hub</h1>
          <p className="text-white/60 mt-2">What would you like to do?</p>
        </div>
        <div className="max-w-3xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <button onClick={() => { setMode("buy"); setLoading(true); }}
              className="group bg-white rounded-2xl shadow-sm border-2 border-transparent hover:border-[#0a3d2e] p-8 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Home size={28} className="text-white" />
              </div>
              <h3 className="font-heading font-bold text-gray-800 text-lg">Buy Property</h3>
              <p className="text-sm text-gray-500 mt-1">Browse verified properties</p>
              <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-[#0a3d2e] group-hover:gap-2 transition-all">
                Explore Properties <ArrowRight size={15} />
              </span>
            </button>
            <Link to="/sell-property"
              className="group bg-white rounded-2xl shadow-sm border-2 border-transparent hover:border-[#c9a227] p-8 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Tag size={28} className="text-white" />
              </div>
              <h3 className="font-heading font-bold text-gray-800 text-lg">Sell Property</h3>
              <p className="text-sm text-gray-500 mt-1">List your property with us</p>
              <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-[#c9a227] group-hover:gap-2 transition-all">
    List Your Property <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Buy mode - browse properties
  const filtered = properties.filter(p => {
    const matchSearch = !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.district?.toLowerCase().includes(search.toLowerCase()) || p.village?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || p.property_type === filterType;
    return matchSearch && matchType && p.status !== "Sold";
  });

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <button onClick={() => setMode(null)} className="text-white/70 hover:text-white text-sm mb-2">← Back to choice</button>
        <h1 className="font-heading text-2xl font-bold text-white">Browse Properties</h1>
        <p className="text-sm text-white/60 mt-0.5">Owner details unlocked for ₹199</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        {/* Search & filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, village, or district..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["All", "Residential", "Commercial", "Agricultural", "Industrial"].map(t => (
              <button key={t} onClick={() => setFilterType(t)} className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${filterType === t ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>{t}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 h-64 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Building2 size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No properties found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(p => (
              <Link key={p.id} to={`/properties/${p.id}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                <div className="h-40 bg-gradient-to-br from-green-100 to-green-50 relative overflow-hidden">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Building2 size={40} className="text-green-200" /></div>
                  )}
                  <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[p.property_type] || "bg-gray-100 text-gray-600"}`}>{p.property_type}</span>
                  <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/90 text-green-600"><CheckCircle size={10} /> Verified</span>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-sm truncate">{p.title}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-1"><MapPin size={11} /><span className="truncate">{[p.village, p.district].filter(Boolean).join(", ") || "—"}</span></div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    {p.area && <span>{p.area}</span>}
                    {p.road_width && <span>• {p.road_width} road</span>}
                  </div>
                  {p.description && <p className="text-xs text-gray-400 mt-2 line-clamp-2">{p.description}</p>}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                    <div>
                      <p className="text-lg font-bold text-[#0a3d2e]">₹{(p.price || 0).toLocaleString("en-IN")}</p>
                      {p.loan_eligible && <p className="text-[10px] text-green-600 font-medium">Loan eligible</p>}
                    </div>
                    <div className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 rounded-lg">
                      <Lock size={12} className="text-[#c9a227]" /><span className="text-xs font-medium text-[#c9a227]">₹199</span>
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
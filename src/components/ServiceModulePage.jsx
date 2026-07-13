import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, IndianRupee, Clock, ArrowRight, Package } from "lucide-react";
import { SERVICE_MODULES } from "@/lib/serviceData";
import { Factory, Globe, FileCheck, Briefcase } from "lucide-react";

const ICONS = { Factory, Globe, FileCheck, Briefcase };

const CAT_COLORS = {
  Registration: "bg-blue-50 text-blue-600",
  Advisory: "bg-amber-50 text-amber-600",
  Subsidy: "bg-green-50 text-green-600",
  Scheme: "bg-violet-50 text-violet-600",
  Loan: "bg-red-50 text-red-600",
  Export: "bg-cyan-50 text-cyan-600",
  Certification: "bg-teal-50 text-teal-600",
  Compliance: "bg-orange-50 text-orange-600",
  Documentation: "bg-indigo-50 text-indigo-600",
  Logistics: "bg-purple-50 text-purple-600",
  Finance: "bg-pink-50 text-pink-600",
  Incentive: "bg-emerald-50 text-emerald-600",
  Tax: "bg-blue-50 text-blue-600",
  License: "bg-amber-50 text-amber-600",
  Company: "bg-violet-50 text-violet-600",
  Organization: "bg-teal-50 text-teal-600",
  IP: "bg-purple-50 text-purple-600",
  "Job Search": "bg-cyan-50 text-cyan-600",
  Recruitment: "bg-green-50 text-green-600",
  "Career Support": "bg-amber-50 text-amber-600",
  Training: "bg-indigo-50 text-indigo-600",
  Support: "bg-gray-50 text-gray-600",
};

export default function ServiceModulePage({ moduleKey }) {
  const mod = SERVICE_MODULES[moduleKey];
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(mod.services.map(s => s.category)))],
    [mod]
  );

  const filtered = mod.services.filter(s =>
    (filterCat === "All" || s.category === filterCat) &&
    (!search || s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase()))
  );

  const Icon = ICONS[mod.icon] || Package;

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
            <Icon size={24} className="text-[#c9a227]" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">{mod.title}</h1>
            <p className="text-sm text-white/60 mt-0.5">{mod.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        {/* Search & filter */}
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${mod.title.toLowerCase()}...`}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setFilterCat(c)}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${filterCat === c ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Service cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(s => (
            <Link key={s.name} to={`${mod.basePath}/${encodeURIComponent(s.name)}`}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all group">
              <div className="flex items-start justify-between mb-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CAT_COLORS[s.category] || "bg-gray-50 text-gray-600"}`}>{s.category}</span>
              </div>
              <h3 className="font-semibold text-gray-800 text-sm mb-1.5">{s.name}</h3>
              <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-3">{s.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-0.5 text-sm font-bold text-[#0a3d2e]"><IndianRupee size={12} />{s.price.toLocaleString("en-IN")}</span>
                  <span className="flex items-center gap-0.5 text-xs text-gray-400"><Clock size={11} />{s.timeline}</span>
                </div>
                <ArrowRight size={15} className="text-[#c9a227] group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Package size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No services found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
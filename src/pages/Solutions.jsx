import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase, Building2, ShoppingBag, Utensils, Truck, Stethoscope,
  Scissors, Dumbbell, Wrench, Sprout, Zap, Cpu, GraduationCap,
  Heart, Globe, Factory, FileCheck, ArrowRight, Search
} from "lucide-react";

const CATEGORIES = [
  { name: "Restaurant", icon: Utensils, color: "bg-red-50 text-red-600" },
  { name: "Hotel", icon: Building2, color: "bg-blue-50 text-blue-600" },
  { name: "Cafe", icon: Utensils, color: "bg-amber-50 text-amber-600" },
  { name: "Bakery", icon: ShoppingBag, color: "bg-orange-50 text-orange-600" },
  { name: "Courier & Logistics", icon: Truck, color: "bg-cyan-50 text-cyan-600" },
  { name: "Medical Store", icon: Stethoscope, color: "bg-green-50 text-green-600" },
  { name: "Salon", icon: Scissors, color: "bg-pink-50 text-pink-600" },
  { name: "Gym & Fitness", icon: Dumbbell, color: "bg-violet-50 text-violet-600" },
  { name: "Retail & Supermarket", icon: ShoppingBag, color: "bg-indigo-50 text-indigo-600" },
  { name: "Construction", icon: Wrench, color: "bg-gray-100 text-gray-600" },
  { name: "Manufacturing", icon: Factory, color: "bg-slate-50 text-slate-600" },
  { name: "Agriculture", icon: Sprout, color: "bg-green-50 text-green-600" },
  { name: "Solar & EV", icon: Zap, color: "bg-yellow-50 text-yellow-600" },
  { name: "IT Company", icon: Cpu, color: "bg-blue-50 text-blue-600" },
  { name: "Digital Marketing", icon: Globe, color: "bg-cyan-50 text-cyan-600" },
  { name: "Education", icon: GraduationCap, color: "bg-purple-50 text-purple-600" },
  { name: "Healthcare", icon: Heart, color: "bg-red-50 text-red-600" },
  { name: "Import Export", icon: Globe, color: "bg-teal-50 text-teal-600" },
];

const SERVICES = [
  "MSME Registration", "Company Registration", "GST Registration", "Trademark Registration",
  "ISO Certification", "FSSAI License", "Drug License", "Factory License",
  "Trade License", "Shop License", "Startup Registration", "Government Licenses",
];

export default function Solutions() {
  const [search, setSearch] = useState("");
  const filtered = CATEGORIES.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <h1 className="font-heading text-2xl font-bold text-white">💼 Prerana Solutions</h1>
        <p className="text-sm text-white/60 mt-1">Business setup consultancy & professional services</p>
      </div>

      <div className="px-6 py-6 space-y-8">
        {/* Hero */}
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-8 text-center">
          <Briefcase size={48} className="text-[#c9a227] mx-auto mb-4" />
          <h2 className="font-heading text-xl font-bold text-white mb-2">Start Your Business with Confidence</h2>
          <p className="text-sm text-white/70 max-w-xl mx-auto">From registration to launch — we handle everything. Choose your business type and get end-to-end support.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search business categories..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
        </div>

        {/* Categories grid */}
        <div>
          <h2 className="font-heading font-semibold text-gray-800 mb-4">Business Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {filtered.map(cat => (
              <Link key={cat.name} to="/consultancy" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-center hover:shadow-md hover:-translate-y-0.5 transition-all group">
                <div className={`w-12 h-12 ${cat.color} rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <cat.icon size={22} />
                </div>
                <p className="text-xs font-medium text-gray-700">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h2 className="font-heading font-semibold text-gray-800 mb-4">Registrations & Licenses</h2>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map(s => (
              <Link key={s} to="/consultancy" className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm text-gray-600 hover:border-[#c9a227] hover:text-[#c9a227] transition-colors">
                <FileCheck size={14} /> {s}
              </Link>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-bold text-gray-800">Need help choosing?</h3>
            <p className="text-sm text-gray-500 mt-1">Our consultants will guide you through every step</p>
          </div>
          <Link to="/consultancy" className="flex items-center gap-2 px-5 py-2.5 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm transition-colors">
            Get Consultation <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
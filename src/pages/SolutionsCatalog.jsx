import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText, IndianRupee, Clock, ArrowRight, X, CheckCircle2,
  Building2, FileCheck, Cpu, Globe, Calculator, Scale, Banknote, Sparkles
} from "lucide-react";

const SERVICES = [
  { name: "Business Registration", price: 2999, timeline: "7-10 days", icon: Building2, category: "Registration" },
  { name: "GST Registration", price: 1499, timeline: "5-7 days", icon: FileText, category: "Registration" },
  { name: "Trademark Registration", price: 6999, timeline: "12-18 months", icon: Scale, category: "Registration" },
  { name: "ISO Certification", price: 4999, timeline: "7-10 days", icon: FileCheck, category: "Registration" },
  { name: "Company Registration", price: 7999, timeline: "10-15 days", icon: Building2, category: "Registration" },
  { name: "Startup India", price: 2999, timeline: "5-7 days", icon: Sparkles, category: "Registration" },
  { name: "MSME Registration", price: 999, timeline: "2-3 days", icon: FileCheck, category: "Registration" },
  { name: "Import Export License", price: 3499, timeline: "5-7 days", icon: Globe, category: "Registration" },
  { name: "FSSAI Food License", price: 2499, timeline: "7-10 days", icon: FileText, category: "License" },
  { name: "Drug License", price: 5999, timeline: "15-20 days", icon: FileCheck, category: "License" },
  { name: "Factory License", price: 8999, timeline: "20-30 days", icon: Building2, category: "License" },
  { name: "Shop License", price: 1999, timeline: "5-7 days", icon: FileText, category: "License" },
  { name: "Digital Marketing", price: 9999, timeline: "Ongoing", icon: Globe, category: "Services" },
  { name: "Website Development", price: 14999, timeline: "15-20 days", icon: Cpu, category: "Services" },
  { name: "Mobile App Development", price: 49999, timeline: "30-60 days", icon: Cpu, category: "Services" },
  { name: "Accounting", price: 2999, timeline: "Monthly", icon: Calculator, category: "Services" },
  { name: "Tax Filing", price: 1499, timeline: "3-5 days", icon: FileText, category: "Services" },
  { name: "Legal Consultancy", price: 1999, timeline: "1 session", icon: Scale, category: "Services" },
  { name: "Loan Assistance", price: 4999, timeline: "10-15 days", icon: Banknote, category: "Services" },
  { name: "Government Schemes", price: 1999, timeline: "Varies", icon: FileCheck, category: "Services" },
];

const CAT_COLORS = {
  Registration: "bg-blue-50 text-blue-600",
  License: "bg-amber-50 text-amber-600",
  Services: "bg-violet-50 text-violet-600",
};

export default function SolutionsCatalog() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [applied, setApplied] = useState(null);

  const categories = ["All", "Registration", "License", "Services"];
  const filtered = filter === "All" ? SERVICES : SERVICES.filter(s => s.category === filter);

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <h1 className="font-heading text-2xl font-bold text-white">💼 Prerana Solutions</h1>
        <p className="text-sm text-white/60 mt-1">Business registrations, licenses & professional services</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        {/* Filters */}
        <div className="flex gap-2 flex-wrap mb-5">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${filter === c ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>{c}</button>
          ))}
        </div>

        {/* Service cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(s => (
            <div key={s.name} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-11 h-11 ${CAT_COLORS[s.category]} rounded-xl flex items-center justify-center`}>
                  <s.icon size={20} />
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CAT_COLORS[s.category]}`}>{s.category}</span>
              </div>
              <h3 className="font-semibold text-gray-800 text-sm">{s.name}</h3>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><IndianRupee size={11} /> {s.price.toLocaleString("en-IN")}</span>
                <span className="flex items-center gap-1"><Clock size={11} /> {s.timeline}</span>
              </div>
              <button onClick={() => setSelected(s)} className="mt-3 w-full py-2 border border-[#0a3d2e] text-[#0a3d2e] rounded-xl text-sm font-medium hover:bg-[#0a3d2e] hover:text-white transition-colors flex items-center justify-center gap-1">
                Apply Now <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Apply modal */}
      {selected && !applied && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">{selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400"><X size={20} /></button>
            </div>
            <div className="bg-amber-50 rounded-xl p-3 mb-4 flex justify-between items-center">
              <div><p className="text-xs text-gray-500">Service Fee</p><p className="text-lg font-bold text-[#0a3d2e]">₹{selected.price.toLocaleString("en-IN")}</p></div>
              <div className="text-right"><p className="text-xs text-gray-500">Timeline</p><p className="text-sm font-medium text-gray-700">{selected.timeline}</p></div>
            </div>
            <div className="space-y-2 mb-4">
              <p className="text-xs text-gray-500 font-medium">Documents typically required:</p>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• PAN Card</li>
                <li>• Aadhaar Card</li>
                <li>• Address Proof</li>
                <li>• Business details (if applicable)</li>
              </ul>
            </div>
            <button onClick={() => { setApplied(selected); setSelected(null); }} className="w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#072e22]">
              Pay ₹{selected.price.toLocaleString("en-IN")} & Apply
            </button>
            <p className="text-[10px] text-gray-400 text-center mt-2">🔒 Secure payment via Razorpay</p>
          </div>
        </div>
      )}

      {/* Success modal */}
      {applied && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 text-center animate-fade-in">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><CheckCircle2 size={32} className="text-green-500" /></div>
            <h2 className="font-heading text-lg font-bold text-gray-800 mb-2">Application Submitted!</h2>
            <p className="text-sm text-gray-500 mb-2">Your <strong>{applied.name}</strong> application has been received.</p>
            <p className="text-xs text-gray-400 mb-6">Application ID: <span className="font-bold text-[#0a3d2e]">SRV-{Date.now().toString().slice(-8)}</span></p>
            <Link to="/dashboard" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Go to Dashboard</Link>
          </div>
        </div>
      )}
    </div>
  );
}
import React from "react";
import { Link } from "react-router-dom";
import {
  Building2, Handshake, Briefcase, Lightbulb, FileText, ArrowRight,
  Factory, Globe, Package, FileCheck, Gauge, Sparkles, LogIn, UserPlus, Compass
} from "lucide-react";

const SERVICES = [
  { title: "Property Hub", desc: "Buy or sell verified properties. Unlock owner details for ₹199.", icon: Building2, path: "/properties", gradient: "from-blue-500 to-cyan-500", bg: "from-blue-50 to-cyan-50" },
  { title: "Franchise Connectivity", desc: "Explore franchise opportunities with 50+ top brands.", icon: Handshake, path: "/franchises", gradient: "from-violet-500 to-purple-500", bg: "from-violet-50 to-purple-50" },
  { title: "Prerana Solutions", desc: "Business registrations, licenses & professional services.", icon: Briefcase, path: "/solutions", gradient: "from-amber-500 to-orange-500", bg: "from-amber-50 to-orange-50" },
  { title: "Business Consultancy", desc: "Expert guidance to start, expand, or transform your business.", icon: Lightbulb, path: "/consultation", gradient: "from-green-500 to-emerald-500", bg: "from-green-50 to-emerald-50" },
  { title: "MSME Services", desc: "Registration, subsidies, loans & government schemes for MSMEs.", icon: Factory, path: "/msme", gradient: "from-teal-500 to-cyan-600", bg: "from-teal-50 to-cyan-50" },
  { title: "Import & Export", desc: "IEC, customs, shipping & international trade services.", icon: Globe, path: "/import-export", gradient: "from-indigo-500 to-blue-600", bg: "from-indigo-50 to-blue-50" },
  { title: "Raw Material Marketplace", desc: "Buy & sell raw materials. Connect with verified suppliers.", icon: Package, path: "/marketplace", gradient: "from-orange-500 to-red-500", bg: "from-orange-50 to-red-50" },
  { title: "Registrations & Licensing", desc: "GST, PAN, FSSAI, trademark, company & all licenses.", icon: FileCheck, path: "/registrations", gradient: "from-purple-500 to-pink-600", bg: "from-purple-50 to-pink-50" },
  { title: "Assessments & Eligibility", desc: "AI-powered readiness scores for business, loans & more.", icon: Gauge, path: "/assessments", gradient: "from-rose-500 to-pink-600", bg: "from-rose-50 to-pink-50" },
  { title: "Resume Builder", desc: "Create ATS-friendly resumes with AI optimization.", icon: FileText, path: "/resume-builder", gradient: "from-cyan-500 to-blue-600", bg: "from-cyan-50 to-blue-50" },
  { title: "Career Services", desc: "Job search, mock interviews, placement & career counselling.", icon: Briefcase, path: "/career", gradient: "from-emerald-500 to-teal-600", bg: "from-emerald-50 to-teal-50" },
  { title: "Quotation Services", desc: "Request IT quotations and AMC contracts instantly.", icon: FileText, path: "/dashboard", gradient: "from-[#0a3d2e] to-[#0d4f3c]", bg: "from-green-50 to-teal-50" },
];

export default function Welcome() {
  return (
    <div className="animate-fade-in">
      {/* Hero with Kannada greeting */}
      <div className="bg-gradient-to-br from-[#0a3d2e] via-[#0d4f3c] to-[#0a3d2e] px-6 py-12 md:py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #c9a227 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#c9a227] via-[#0a3d2e] to-[#c9a227]" />
        <div className="relative max-w-3xl mx-auto">
          <div className="text-5xl mb-4 animate-fade-in">🙏</div>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-white animate-fade-in">ನಮಸ್ಕಾರ!</h1>
          <h2 className="font-heading text-xl md:text-3xl font-semibold text-[#c9a227] mt-3 animate-fade-in">ಪ್ರೇರಣಾ ಒನ್ಗೆ ಸ್ವಾಗತ</h2>
          <p className="text-white/70 mt-5 text-base md:text-lg italic animate-fade-in">"ನಿಮ್ಮ ಕನಸುಗಳಿಗೆ ನಮ್ಮ ಪ್ರೇರಣೆ."</p>
          <p className="text-[#c9a227] font-medium text-sm mt-3 animate-fade-in">Buy Property • Sell Property • Start Business • Get Franchise • Build Your Future</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s, i) => (
            <Link key={i} to={s.path}
              className={`group bg-gradient-to-br ${s.bg} rounded-2xl p-6 border border-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden`}>
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <s.icon size={26} className="text-white" />
              </div>
              <h3 className="font-heading font-bold text-gray-800 text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">{s.desc}</p>
              <div className="flex items-center gap-1 text-sm font-bold text-[#0a3d2e] group-hover:gap-2 transition-all">
                Explore <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>

        {/* AI banner */}
        <div className="mt-8 bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <Sparkles size={24} className="text-[#c9a227]" />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-white text-lg">AI-Powered Platform</h3>
              <p className="text-sm text-white/60 mt-0.5">Smart assessments, AI resume optimization & intelligent recommendations</p>
            </div>
          </div>
          <Link to="/assessments" className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
            Try AI Assessment <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
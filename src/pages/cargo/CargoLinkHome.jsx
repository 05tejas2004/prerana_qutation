import React from "react";
import { Link } from "react-router-dom";
import { Truck, Package, Share2, ShieldCheck, Lock, Star, TrendingUp, ArrowRight, Route as RouteIcon } from "lucide-react";

export default function CargoLinkHome() {
  const options = [
    {
      title: "Vehicle Owner",
      desc: "Own a truck, pickup, Tata Ace, tempo, or any commercial vehicle? Publish your available cargo space and earn.",
      icon: Truck,
      path: "/cargo/load-owner",
      gradient: "from-blue-500 to-indigo-600",
      features: ["Publish shared loads", "Manage bookings", "Track earnings"],
    },
    {
      title: "Need a Transporter",
      desc: "Searching for available transport providers to move your goods? Browse verified vehicle owners.",
      icon: Package,
      icon2: true,
      path: "/cargo/browse-loads",
      gradient: "from-amber-500 to-orange-600",
      features: ["Smart search filters", "Verified owners", "Best prices"],
    },
    {
      title: "Share Your Load",
      desc: "Already travelling with empty cargo space? Share it and split costs with another customer.",
      icon: Share2,
      path: "/cargo/share-load",
      gradient: "from-emerald-500 to-teal-600",
      features: ["Publish available space", "Match with customers", "Save transport costs"],
      featured: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-10">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs text-white/80 mb-3">
            <ShieldCheck size={12} /> Verified Vehicle Owners Only
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-white">Prerana CargoLink</h1>
          <p className="text-lg text-[#c9a227] font-semibold mt-2">Share Your Load. Save Your Cost.</p>
          <p className="text-sm text-white/60 mt-2 max-w-2xl mx-auto">
            A marketplace where vehicle owners share available cargo space with customers who need to transport goods — saving costs for everyone.
          </p>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8 max-w-5xl mx-auto space-y-8">
        {/* Three options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <Link
                key={opt.title}
                to={opt.path}
                className={`group bg-white rounded-2xl shadow-sm border ${opt.featured ? "border-[#c9a227] ring-2 ring-[#c9a227]/20" : "border-gray-100"} overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all`}
              >
                <div className={`bg-gradient-to-br ${opt.gradient} p-6`}>
                  <Icon size={32} className="text-white" />
                  {opt.featured && (
                    <span className="inline-block mt-2 bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full">★ Main Feature</span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-lg font-bold text-gray-800">{opt.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{opt.desc}</p>
                  <ul className="mt-3 space-y-1">
                    {opt.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#c9a227]" /> {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-[#0a3d2e] group-hover:gap-2 transition-all">
                    Get Started <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* How it works */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-4 text-center">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: 1, title: "Publish / Search", desc: "Vehicle owners publish available cargo space. Customers search for matching loads.", icon: RouteIcon },
              { step: 2, title: "View Limited Details", desc: "Browse loads with locked sensitive info — vehicle number, driver name, phone, exact addresses.", icon: Lock },
              { step: 3, title: "Unlock for ₹199", desc: "Pay a small unlock fee to reveal complete contact and location details permanently.", icon: ShieldCheck },
              { step: 4, title: "Book & Track", desc: "Contact the vehicle owner directly, book the space, and track delivery to completion.", icon: TrendingUp },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 bg-[#0a3d2e]/10 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <s.icon size={20} className="text-[#0a3d2e]" />
                </div>
                <div className="text-xs font-bold text-[#c9a227]">STEP {s.step}</div>
                <h4 className="text-sm font-semibold text-gray-800 mt-0.5">{s.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Locked info notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
          <Lock size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-800 text-sm">Sensitive Information is Protected</h3>
            <p className="text-xs text-amber-700 mt-1">
              Vehicle number, driver name, phone number, email, exact pickup/drop addresses, and live location are hidden until the unlock fee is paid. This protects vehicle owners and ensures genuine inquiries only.
            </p>
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/cargo/load-customer" className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-all">
            <Package size={20} className="text-[#0a3d2e] mx-auto mb-1" />
            <p className="text-xs font-medium text-gray-700">My Bookings</p>
          </Link>
          <Link to="/cargo/load-customer" className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-all">
            <Lock size={20} className="text-[#0a3d2e] mx-auto mb-1" />
            <p className="text-xs font-medium text-gray-700">Unlocked Loads</p>
          </Link>
          <Link to="/cargo/load-owner" className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-all">
            <TrendingUp size={20} className="text-[#0a3d2e] mx-auto mb-1" />
            <p className="text-xs font-medium text-gray-700">Owner Dashboard</p>
          </Link>
          <Link to="/cargo/browse-loads" className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-all">
            <Star size={20} className="text-[#0a3d2e] mx-auto mb-1" />
            <p className="text-xs font-medium text-gray-700">Browse Loads</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
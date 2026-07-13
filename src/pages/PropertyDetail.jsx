const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft, Lock, Unlock, MapPin, IndianRupee, Building2, Ruler,
  Droplet, Zap, Phone, MessageCircle, FileText, CheckCircle, Shield
} from "lucide-react";

export default function PropertyDetail() {
  const { id } = useParams();
  const [prop, setProp] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    db.entities.Property.filter({ id }).then(([d]) => setProp(d));
  }, [id]);

  const handleUnlock = () => {
    setUnlocking(true);
    setTimeout(() => { setUnlocked(true); setUnlocking(false); }, 1200);
  };

  if (!prop) return <div className="p-12 text-center text-gray-400">Loading property...</div>;

  const lockedFields = [
    { icon: Phone, label: "Owner Name", value: prop.owner_name },
    { icon: Phone, label: "Phone Number", value: prop.owner_phone },
    { icon: MessageCircle, label: "WhatsApp", value: prop.owner_whatsapp },
    { icon: FileText, label: "Survey Number", value: prop.survey_number },
    { icon: MapPin, label: "Exact Location", value: prop.exact_location },
    { icon: Building2, label: "Owner Address", value: prop.owner_address },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center gap-4">
        <Link to="/properties" className="flex items-center gap-1 text-white/70 hover:text-white text-sm">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto">
        {/* Image */}
        <div className="h-72 bg-gradient-to-br from-green-100 to-green-50 rounded-2xl overflow-hidden mb-6 relative">
          {prop.image_url ? (
            <img src={prop.image_url} alt={prop.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 size={64} className="text-green-200" />
            </div>
          )}
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700">
            {prop.property_type}
          </span>
        </div>

        {/* Title & price */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl font-bold text-gray-800">{prop.title}</h1>
            <div className="flex items-center gap-1 text-sm text-gray-400 mt-1">
              <MapPin size={14} />
              {[prop.village, prop.taluk, prop.district, prop.state].filter(Boolean).join(", ")}
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-[#0a3d2e]">₹{(prop.price || 0).toLocaleString("en-IN")}</p>
            {prop.negotiable && <p className="text-sm text-[#c9a227] font-medium">Negotiable</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property specs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-heading font-semibold text-gray-800 mb-4">Property Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { icon: Ruler, label: "Area", value: prop.area },
                  { icon: Building2, label: "Dimensions", value: prop.dimensions },
                  { icon: MapPin, label: "Road Width", value: prop.road_width },
                  { icon: Droplet, label: "Water", value: prop.water ? "Available" : "Not available" },
                  { icon: Zap, label: "Electricity", value: prop.electricity ? "Available" : "Not available" },
                  { icon: Shield, label: "Loan Eligible", value: prop.loan_eligible ? "Yes" : "No" },
                ].map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <s.icon size={16} className="text-[#c9a227] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">{s.label}</p>
                      <p className="text-sm font-medium text-gray-700">{s.value || "—"}</p>
                    </div>
                  </div>
                ))}
              </div>
              {prop.nearby_places && (
                <div className="mt-4 pt-4 border-t border-gray-50">
                  <p className="text-xs text-gray-400 mb-1">Nearby Places</p>
                  <p className="text-sm text-gray-600">{prop.nearby_places}</p>
                </div>
              )}
              {prop.description && (
                <div className="mt-4 pt-4 border-t border-gray-50">
                  <p className="text-xs text-gray-400 mb-1">Description</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{prop.description}</p>
                </div>
              )}
            </div>

            {/* Locked owner details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-semibold text-gray-800">Owner Contact Details</h2>
                {!unlocked && <span className="flex items-center gap-1 text-xs text-[#c9a227] font-medium"><Lock size={12} /> Locked</span>}
                {unlocked && <span className="flex items-center gap-1 text-xs text-green-600 font-medium"><Unlock size={12} /> Unlocked</span>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lockedFields.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <f.icon size={16} className={unlocked ? "text-[#0a3d2e]" : "text-gray-300"} />
                    <div>
                      <p className="text-xs text-gray-400">{f.label}</p>
                      <p className="text-sm font-medium text-gray-700">
                        {unlocked ? (f.value || "—") : "••••••••"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: unlock CTA */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-4">
              {!unlocked ? (
                <>
                  <div className="text-center mb-4">
                    <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Lock size={28} className="text-[#c9a227]" />
                    </div>
                    <h3 className="font-heading font-bold text-gray-800">Unlock Owner Details</h3>
                    <p className="text-xs text-gray-400 mt-1">Get instant access to contact info</p>
                  </div>
                  <ul className="space-y-2 mb-5">
                    {["Owner name & phone", "WhatsApp number", "Survey number", "Exact Google Maps location", "Owner address"].map((t, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle size={14} className="text-green-500 shrink-0" /> {t}
                      </li>
                    ))}
                  </ul>
                  <button onClick={handleUnlock} disabled={unlocking}
                    className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-60">
                    {unlocking ? "Processing..." : "Unlock for ₹199"}
                  </button>
                  <p className="text-[10px] text-gray-400 text-center mt-2">Secure payment via UPI / Card / Net Banking</p>
                </>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Unlock size={28} className="text-green-600" />
                    </div>
                    <h3 className="font-heading font-bold text-gray-800">Details Unlocked!</h3>
                    <p className="text-xs text-gray-400 mt-1">You can now contact the owner</p>
                  </div>
                  <a href={`tel:${prop.owner_phone}`} className="flex items-center justify-center gap-2 w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22] transition-colors mb-2">
                    <Phone size={15} /> Call Owner
                  </a>
                  {prop.owner_whatsapp && (
                    <a href={`https://wa.me/${prop.owner_whatsapp}`} target="_blank" className="flex items-center justify-center gap-2 w-full py-3 bg-green-500 text-white rounded-xl font-medium text-sm hover:bg-green-600 transition-colors">
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import { ArrowLeft, Package, MapPin, IndianRupee, Lock, CheckCircle, Phone, Mail, Building2, Shield, CheckCircle2 } from "lucide-react";

export default function RawMaterialDetail() {
  const { id } = useParams();
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    db.entities.RawMaterial.filter({ id }).then(([d]) => {
      setMaterial(d);
      setLoading(false);
    });
  }, [id]);

  const handleUnlock = () => {
    setUnlocking(true);
    setTimeout(() => { setUnlocking(false); setUnlocked(true); }, 1500);
  };

  if (loading) return <div className="p-12 text-center text-gray-400">Loading...</div>;
  if (!material) return <div className="p-12 text-center text-gray-400">Product not found.</div>;

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <Link to="/marketplace" className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to Marketplace</Link>
        <h1 className="font-heading text-xl font-bold text-white">{material.product_name}</h1>
        <p className="text-sm text-white/60">{material.category}</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Image */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-60 bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
              {material.image_url ? <img src={material.image_url} alt={material.product_name} className="w-full h-full object-cover" /> : <Package size={48} className="text-gray-300" />}
            </div>
            <div className="p-4 grid grid-cols-3 gap-3">
              <div className="text-center"><p className="text-sm font-bold text-[#0a3d2e]">₹{(material.price || 0).toLocaleString("en-IN")}</p><p className="text-xs text-gray-400">per {material.unit}</p></div>
              <div className="text-center"><p className="text-sm font-bold text-gray-700">{material.min_order_qty}</p><p className="text-xs text-gray-400">Min Order</p></div>
              <div className="text-center"><p className="text-sm font-bold text-gray-700">{material.available_qty || "—"}</p><p className="text-xs text-gray-400">Available</p></div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="font-heading font-semibold text-gray-800 mb-2">Product Details</h2>
              {material.description && <p className="text-sm text-gray-600 mb-3">{material.description}</p>}
              {material.specifications && (
                <div className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 mt-2"><span className="font-medium text-gray-700">Specifications: </span>{material.specifications}</div>
              )}
              <div className="flex items-center gap-3 mt-3">
                {material.verified && <span className="flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium"><CheckCircle size={12} /> Verified Supplier</span>}
                {material.gst_verified && <span className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium"><Shield size={12} /> GST Verified</span>}
              </div>
            </div>

            {/* Supplier info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="font-heading font-semibold text-gray-800 mb-3">Supplier Information</h2>
              {unlocked ? (
                <div className="space-y-2.5 animate-fade-in">
                  <div className="flex items-center gap-2 text-sm text-gray-700"><Building2 size={15} className="text-[#0a3d2e]" /> {material.supplier_company || "—"}</div>
                  <div className="flex items-center gap-2 text-sm text-gray-700"><Package size={15} className="text-[#0a3d2e]" /> {material.supplier_name}</div>
                  <div className="flex items-center gap-2 text-sm text-gray-700"><Phone size={15} className="text-[#0a3d2e]" /> {material.supplier_phone}</div>
                  {material.supplier_email && <div className="flex items-center gap-2 text-sm text-gray-700"><Mail size={15} className="text-[#0a3d2e]" /> {material.supplier_email}</div>}
                  {material.supplier_location && <div className="flex items-center gap-2 text-sm text-gray-700"><MapPin size={15} className="text-[#0a3d2e]" /> {material.supplier_location}</div>}
                  {material.supplier_gstin && <div className="flex items-center gap-2 text-sm text-gray-700"><Shield size={15} className="text-[#0a3d2e]" /> GSTIN: {material.supplier_gstin}</div>}
                  <div className="bg-green-50 rounded-xl p-3 mt-3 flex items-center gap-2 text-sm text-green-700"><CheckCircle2 size={16} /> Supplier details unlocked. You can now contact them directly.</div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm text-gray-400"><Building2 size={15} /> {material.supplier_company ? "••••••••" : "—"}</div>
                  <div className="flex items-center gap-2 text-sm text-gray-400"><Package size={15} /> ••••••••</div>
                  <div className="flex items-center gap-2 text-sm text-gray-400"><Phone size={15} /> +91 XXXXX XXXXX</div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-3 text-center">
                    <Lock size={24} className="text-[#c9a227] mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">Unlock Supplier Details</p>
                    <p className="text-xs text-gray-400 mt-1 mb-3">Get direct contact with the supplier</p>
                    <button onClick={handleUnlock} disabled={unlocking} className="px-5 py-2.5 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm disabled:opacity-50">
                      {unlocking ? "Processing..." : "Unlock for ₹199"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
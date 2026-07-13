const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Search, Package, MapPin, IndianRupee, Tag, ArrowRight, Boxes, Lock, CheckCircle } from "lucide-react";
import { RAW_MATERIAL_CATEGORIES } from "@/lib/serviceData";

const CAT_COLORS = {
  Steel: "bg-gray-100 text-gray-700", Iron: "bg-gray-100 text-gray-700",
  Cement: "bg-blue-50 text-blue-600", Bricks: "bg-orange-50 text-orange-600",
  Sand: "bg-amber-50 text-amber-600", Electrical: "bg-yellow-50 text-yellow-600",
  Chemicals: "bg-purple-50 text-purple-600", Plastic: "bg-pink-50 text-pink-600",
  Packaging: "bg-indigo-50 text-indigo-600", "Food Ingredients": "bg-green-50 text-green-600",
  Agriculture: "bg-green-50 text-green-600", Cotton: "bg-teal-50 text-teal-600",
  Textile: "bg-violet-50 text-violet-600", Paper: "bg-gray-50 text-gray-600",
  Wood: "bg-amber-50 text-amber-700", Glass: "bg-cyan-50 text-cyan-600",
  Furniture: "bg-orange-50 text-orange-600", "Medical Equipment": "bg-red-50 text-red-600",
  "Automobile Parts": "bg-blue-50 text-blue-600", "Electronic Components": "bg-indigo-50 text-indigo-600",
  "Solar Equipment": "bg-amber-50 text-amber-600", "Industrial Machinery": "bg-gray-100 text-gray-700",
  "Construction Equipment": "bg-orange-50 text-orange-600", Stationery: "bg-blue-50 text-blue-600",
  "Printing Materials": "bg-purple-50 text-purple-600", "Office Supplies": "bg-gray-50 text-gray-600",
};

export default function RawMaterialMarketplace() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [mode, setMode] = useState(null);
  const [sellForm, setSellForm] = useState({ product_name: "", category: "Steel", description: "", unit: "Kg", price: 0, min_order_qty: 1, supplier_name: "", supplier_company: "", supplier_phone: "", supplier_email: "", supplier_location: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sold, setSold] = useState(false);

  useEffect(() => {
    if (mode === "buy") {
      db.entities.RawMaterial.list("-created_date", 100).then(data => {
        setMaterials(data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [mode]);

  const handleSell = async () => {
    if (!sellForm.product_name || !sellForm.price || !sellForm.supplier_name) return;
    setSubmitting(true);
    await db.entities.RawMaterial.create({
      ...sellForm,
      price: parseFloat(sellForm.price),
      min_order_qty: parseInt(sellForm.min_order_qty) || 1,
      status: "Active",
      verified: false,
      gst_verified: false,
    });
    setSubmitting(false);
    setSold(true);
  };

  if (sold) {
    return (
      <div className="animate-fade-in min-h-[70vh] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-500" /></div>
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-2">Product Listed!</h2>
          <p className="text-sm text-gray-500 mb-6">Your raw material listing has been submitted. Our team will verify and publish it within 24 hours.</p>
          <Link to="/marketplace" onClick={() => { setSold(false); setMode(null); }} className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Back to Marketplace</Link>
        </div>
      </div>
    );
  }

  // Choice screen
  if (!mode) {
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-br from-[#0a3d2e] via-[#0d4f3c] to-[#0a3d2e] px-6 py-12 text-center">
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-white">📦 Raw Material Marketplace</h1>
          <p className="text-white/60 mt-2">Connect manufacturers, suppliers, and buyers</p>
        </div>
        <div className="max-w-3xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <button onClick={() => { setMode("buy"); setLoading(true); }}
              className="group bg-white rounded-2xl shadow-sm border-2 border-transparent hover:border-[#0a3d2e] p-8 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Package size={28} className="text-white" />
              </div>
              <h3 className="font-heading font-bold text-gray-800 text-lg">Buy Materials</h3>
              <p className="text-sm text-gray-500 mt-1">Browse verified suppliers</p>
              <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-[#0a3d2e] group-hover:gap-2 transition-all">Explore <ArrowRight size={15} /></span>
            </button>
            <button onClick={() => setMode("sell")}
              className="group bg-white rounded-2xl shadow-sm border-2 border-transparent hover:border-[#c9a227] p-8 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Tag size={28} className="text-white" />
              </div>
              <h3 className="font-heading font-bold text-gray-800 text-lg">Sell Materials</h3>
              <p className="text-sm text-gray-500 mt-1">List your products for buyers</p>
              <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-[#c9a227] group-hover:gap-2 transition-all">List Now <ArrowRight size={15} /></span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sell form
  if (mode === "sell") {
    const sf = (key) => ({ value: sellForm[key], onChange: e => setSellForm(p => ({ ...p, [key]: e.target.value })) });
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
          <button onClick={() => setMode(null)} className="text-white/70 hover:text-white text-sm mb-2">← Back to choice</button>
          <h1 className="font-heading text-2xl font-bold text-white">List Your Product</h1>
          <p className="text-sm text-white/60 mt-0.5">Reach thousands of buyers on our marketplace</p>
        </div>
        <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Product Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input {...sf("product_name")} placeholder="Product Name *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2" />
                <select {...sf("category")} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
                  {RAW_MATERIAL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <input {...sf("unit")} placeholder="Unit (Kg, Ton, Bag)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("price")} type="number" placeholder="Price per unit (₹) *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("min_order_qty")} type="number" placeholder="Min Order Qty" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <textarea {...sf("description")} placeholder="Product description & specifications" rows={3} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2 resize-none" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Supplier Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input {...sf("supplier_name")} placeholder="Contact Name *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("supplier_company")} placeholder="Company Name" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("supplier_phone")} placeholder="Phone" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("supplier_email")} placeholder="Email" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...sf("supplier_location")} placeholder="Location / City" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2" />
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-gray-600">
              ℹ️ Your listing will be reviewed and verified by our team before going live. GST verification may be required.
            </div>
            <button onClick={handleSell} disabled={submitting || !sellForm.product_name || !sellForm.price || !sellForm.supplier_name}
              className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm disabled:opacity-50">
              {submitting ? "Submitting..." : "Submit for Verification"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Buy mode
  const filtered = materials.filter(m => {
    const matchSearch = !search || m.product_name?.toLowerCase().includes(search.toLowerCase()) || m.description?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || m.category === filterCat;
    return matchSearch && matchCat && m.status === "Active";
  });

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <button onClick={() => setMode(null)} className="text-white/70 hover:text-white text-sm mb-2">← Back to choice</button>
        <h1 className="font-heading text-2xl font-bold text-white">Browse Materials</h1>
        <p className="text-sm text-white/60 mt-0.5">Supplier details unlocked for ₹199</p>
      </div>
      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search materials..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["All", "Steel", "Cement", "Chemicals", "Plastic", "Electrical"].map(c => (
              <button key={c} onClick={() => setFilterCat(c)} className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${filterCat === c ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>{c}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 h-56 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Boxes size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No materials found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(m => (
              <Link key={m.id} to={`/marketplace/${m.id}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                <div className="h-36 bg-gradient-to-br from-gray-100 to-gray-50 relative">
                  {m.image_url ? <img src={m.image_url} alt={m.product_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" /> :
                    <div className="w-full h-full flex items-center justify-center"><Package size={36} className="text-gray-300" /></div>}
                  <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium ${CAT_COLORS[m.category] || "bg-gray-50 text-gray-600"}`}>{m.category}</span>
                  {m.verified && <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/90 text-green-600"><CheckCircle size={10} /> Verified</span>}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-sm truncate">{m.product_name}</h3>
                  {m.supplier_location && <div className="flex items-center gap-1 text-xs text-gray-400 mt-1"><MapPin size={11} /> {m.supplier_location}</div>}
                  {m.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{m.description}</p>}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                    <div><p className="text-lg font-bold text-[#0a3d2e]">₹{(m.price || 0).toLocaleString("en-IN")}<span className="text-xs font-normal text-gray-400">/{m.unit}</span></p><p className="text-[10px] text-gray-400">Min: {m.min_order_qty} {m.unit}</p></div>
                    <div className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 rounded-lg"><Lock size={12} className="text-[#c9a227]" /><span className="text-xs font-medium text-[#c9a227]">₹199</span></div>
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
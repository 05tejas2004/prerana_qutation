const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Link } from "react-router-dom";

import { ArrowLeft, Upload, CheckCircle, Building2, X, Image as ImageIcon } from "lucide-react";

const PROPERTY_TYPES = ["Residential", "Commercial", "Agricultural", "Industrial"];

export default function SellProperty() {
  const [form, setForm] = useState({
    owner_name: "", owner_phone: "", owner_email: "",
    property_type: "Residential", title: "", description: "",
    area: "", dimensions: "", village: "", district: "", state: "Karnataka",
    road_width: "", expected_price: 0, message: "",
  });
  const [images, setImages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(prev => [...prev, ...files]);
  };
  const handleDocChange = (e) => {
    const files = Array.from(e.target.files);
    setDocuments(prev => [...prev, ...files]);
  };
  const removeImage = (i) => setImages(prev => prev.filter((_, idx) => idx !== i));
  const removeDoc = (i) => setDocuments(prev => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    if (!form.owner_name || !form.owner_phone || !form.expected_price) return;
    setSubmitting(true);

    // Upload images
    const imageUrls = [];
    for (const img of images.slice(0, 5)) {
      try {
        const { file_url } = await db.integrations.Core.UploadFile({ file: img });
        imageUrls.push(file_url);
      } catch {}
    }

    // Upload documents
    const docUrls = [];
    for (const doc of documents.slice(0, 5)) {
      try {
        const { file_url } = await db.integrations.Core.UploadFile({ file: doc });
        docUrls.push(file_url);
      } catch {}
    }

    await db.entities.PropertyListingRequest.create({
      ...form,
      expected_price: parseFloat(form.expected_price) || 0,
      image_urls: JSON.stringify(imageUrls),
      document_urls: JSON.stringify(docUrls),
    });

    setSubmitting(false);
    setSubmitted(true);
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  if (submitted) {
    return (
      <div className="animate-fade-in min-h-[70vh] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-2">Thank You!</h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            Your property listing request has been submitted successfully. Our Prerana team will contact you shortly for verification.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-xs text-[#c9a227] font-medium">⏱️ Verification typically takes 2-3 business days</p>
          </div>
          <Link to="/properties" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22] transition-colors">
            Back to Property Hub
          </Link>
          <Link to="/dashboard" className="block w-full py-2 mt-2 text-sm text-gray-500 hover:text-gray-700">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <Link to="/properties" className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2">
          <ArrowLeft size={15} /> Back to Property Hub
        </Link>
        <h1 className="font-heading text-2xl font-bold text-white">🏡 Sell Your Property</h1>
        <p className="text-sm text-white/60 mt-1">We verify every property before publishing</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        {/* Info banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <Building2 size={20} className="text-[#c9a227] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#c9a227]">Verified Listings Only</p>
            <p className="text-xs text-gray-600 mt-1">Fill in your property details below. Our team will verify the information and contact you before publishing your listing.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          {/* Owner info */}
          <div>
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Owner Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input {...f("owner_name")} placeholder="Owner Name *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <input {...f("owner_phone")} placeholder="Phone Number *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
              <input {...f("owner_email")} placeholder="Email" type="email" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20 md:col-span-2" />
            </div>
          </div>

          {/* Property details */}
          <div>
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Property Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input {...f("title")} placeholder="Property Title (e.g. 3 BHK Apartment)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2" />
              <select {...f("property_type")} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
                {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
              <input {...f("expected_price")} type="number" placeholder="Expected Price (₹) *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <input {...f("area")} placeholder="Area (e.g. 1200 sq ft)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <input {...f("dimensions")} placeholder="Dimensions (e.g. East facing)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <input {...f("village")} placeholder="Village / Area" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <input {...f("district")} placeholder="District" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <input {...f("road_width")} placeholder="Road Width (e.g. 30 ft)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              <textarea {...f("description")} placeholder="Property Description" rows={3} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2 resize-none" />
              <textarea {...f("message")} placeholder="Additional message for our team" rows={2} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2 resize-none" />
            </div>
          </div>

          {/* Image upload */}
          <div>
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Upload Images</h2>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-8 cursor-pointer hover:border-[#0a3d2e] transition-colors">
              <Upload size={24} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Click to upload property images</span>
              <span className="text-xs text-gray-400 mt-1">JPG, PNG up to 5 images</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
            </label>
            {images.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-3">
                {images.map((img, i) => (
                  <div key={i} className="relative">
                    <img src={URL.createObjectURL(img)} alt={`Property ${i + 1}`} className="w-20 h-20 rounded-xl object-cover" />
                    <button onClick={() => removeImage(i)} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Document upload */}
          <div>
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Upload Documents</h2>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-8 cursor-pointer hover:border-[#0a3d2e] transition-colors">
              <Upload size={24} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Click to upload property documents</span>
              <span className="text-xs text-gray-400 mt-1">PDF, JPG up to 5 files</span>
              <input type="file" multiple className="hidden" onChange={handleDocChange} />
            </label>
            {documents.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-3">
                {documents.map((doc, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
                    <ImageIcon size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-600 max-w-[120px] truncate">{doc.name}</span>
                    <button onClick={() => removeDoc(i)} className="text-red-400"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <button onClick={handleSubmit} disabled={submitting || !form.owner_name || !form.owner_phone || !form.expected_price}
            className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? "Submitting..." : "Submit for Verification"}
          </button>
        </div>
      </div>
    </div>
  );
}
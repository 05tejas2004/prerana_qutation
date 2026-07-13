const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";

import { SERVICE_MODULES, STANDARD_WORKFLOW, STANDARD_FAQS } from "@/lib/serviceData";
import {
  ArrowLeft, IndianRupee, Clock, FileText, CheckCircle, CheckCircle2,
  X, Upload, ChevronRight, Shield, Award
} from "lucide-react";

export default function ServiceDetail({ moduleKey }) {
  const { serviceName } = useParams();
  const decodedName = decodeURIComponent(serviceName);
  const mod = SERVICE_MODULES[moduleKey];
  const service = mod?.services.find(s => s.name === decodedName);

  const [form, setForm] = useState({ client_name: "", client_phone: "", client_email: "", budget: "", location: "", timeline: "", description: "" });
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(null);

  if (!service) {
    return (
      <div className="p-12 text-center">
        <p className="text-gray-400">Service not found.</p>
        <Link to={mod?.basePath || "/welcome"} className="text-[#0a3d2e] text-sm hover:underline mt-2 inline-block">← Back to {mod?.title}</Link>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!form.client_name || !form.client_phone) return;
    setSubmitting(true);

    const docUrls = [];
    for (const doc of documents.slice(0, 5)) {
      try {
        const { file_url } = await db.integrations.Core.UploadFile({ file: doc });
        docUrls.push(file_url);
      } catch {}
    }

    await db.entities.ServiceRequest.create({
      ...form,
      service_type: service.name,
      category: mod.category,
      document_urls: JSON.stringify(docUrls),
      status: "New",
    });

    setSubmitting(false);
    setApplied(`SRV-${Date.now().toString().slice(-8)}`);
  };

  if (applied) {
    return (
      <div className="animate-fade-in min-h-[70vh] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-green-500" />
          </div>
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
          <p className="text-sm text-gray-500 mb-4">Your <strong>{service.name}</strong> application has been received.</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left">
            <div className="flex justify-between text-sm mb-2"><span className="text-gray-500">Application ID:</span><span className="font-bold text-[#0a3d2e]">{applied}</span></div>
            <div className="flex justify-between text-sm mb-2"><span className="text-gray-500">Service:</span><span className="font-medium text-gray-700">{service.name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Fee:</span><span className="font-medium text-[#0a3d2e]">₹{service.price.toLocaleString("en-IN")}</span></div>
          </div>
          <p className="text-xs text-gray-400 mb-6">A dedicated executive will be assigned within 24 hours. Track your application from your dashboard.</p>
          <Link to="/dashboard" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Go to Dashboard</Link>
          <Link to={mod.basePath} className="block w-full py-2 mt-2 text-sm text-gray-500 hover:text-gray-700">Browse More Services</Link>
        </div>
      </div>
    );
  }

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <Link to={mod.basePath} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to {mod.title}</Link>
        <h1 className="font-heading text-xl font-bold text-white">{service.name}</h1>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1 text-[#c9a227] font-bold"><IndianRupee size={14} />{service.price.toLocaleString("en-IN")}</span>
          <span className="flex items-center gap-1 text-white/60 text-sm"><Clock size={13} /> {service.timeline}</span>
          <span className="px-2 py-0.5 bg-white/10 rounded-full text-xs text-white/80">{service.category}</span>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto space-y-5">
        {/* Description */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-heading font-semibold text-gray-800 mb-2">Overview</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{service.description}</p>
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
            <div className="flex items-center gap-1.5 text-xs text-gray-500"><Shield size={14} className="text-[#0a3d2e]" /> Verified Process</div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500"><Award size={14} className="text-[#c9a227]" /> Dedicated Executive</div>
          </div>
        </div>

        {/* Required Documents */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-heading font-semibold text-gray-800 mb-3">Required Documents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {service.documents.map((doc, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle size={14} className="text-green-500 shrink-0" /> {doc}
              </div>
            ))}
          </div>
        </div>

        {/* Workflow Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-heading font-semibold text-gray-800 mb-4">Process Workflow</h2>
          <div className="space-y-3">
            {STANDARD_WORKFLOW.map((w, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-[#0a3d2e] text-white text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                  {i < STANDARD_WORKFLOW.length - 1 && <div className="w-0.5 h-8 bg-gray-200 mt-1" />}
                </div>
                <div className="pt-1">
                  <p className="text-sm font-medium text-gray-700">{w.step}</p>
                  <p className="text-xs text-gray-400">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-heading font-semibold text-gray-800 mb-3">FAQs</h2>
          <div className="space-y-3">
            {STANDARD_FAQS.map((faq, i) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-700">{faq.q}</p>
                <p className="text-xs text-gray-500 mt-0.5">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Application Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading font-semibold text-gray-800">Apply Now</h2>
              <p className="text-xs text-gray-400">Fill in your details to get started</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-[#0a3d2e]">₹{service.price.toLocaleString("en-IN")}</p>
              <p className="text-xs text-gray-400">Service Fee</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <input {...f("client_name")} placeholder="Your Name *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
            <input {...f("client_phone")} placeholder="Phone Number *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20" />
            <input {...f("client_email")} placeholder="Email" type="email" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20 md:col-span-2" />
            <input {...f("budget")} placeholder="Budget (optional)" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
            <input {...f("location")} placeholder="Location / City" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
            <input {...f("timeline")} placeholder="Preferred Timeline" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
            <textarea {...f("description")} placeholder="Additional details about your requirement..." rows={3} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2 resize-none" />
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-5 cursor-pointer hover:border-[#0a3d2e] transition-colors mb-3">
            <Upload size={20} className="text-gray-400 mb-1" />
            <span className="text-xs text-gray-500">Upload documents (PAN, Aadhaar, etc.)</span>
            <input type="file" multiple className="hidden" onChange={e => setDocuments(Array.from(e.target.files))} />
          </label>
          {documents.length > 0 && <p className="text-xs text-gray-500 mb-3">{documents.length} file(s) selected</p>}

          <button onClick={handleSubmit} disabled={submitting || !form.client_name || !form.client_phone}
            className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2 transition-colors">
            {submitting ? "Processing..." : <>Pay ₹{service.price.toLocaleString("en-IN")} & Apply <ChevronRight size={16} /></>}
          </button>
          <p className="text-[10px] text-gray-400 text-center mt-2">🔒 Secure payment via Razorpay</p>
        </div>
      </div>
    </div>
  );
}
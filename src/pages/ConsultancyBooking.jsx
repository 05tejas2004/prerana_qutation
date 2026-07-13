const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  Lightbulb, Rocket, TrendingUp, Search, Wallet, Target,
  Cpu, Sparkles, Handshake, Banknote, X, CheckCircle2, Upload, ArrowRight
} from "lucide-react";

const GOALS = [
  { name: "Start a Business", icon: Rocket, color: "bg-green-50 text-green-600", desc: "From idea to launch" },
  { name: "Expand Existing Business", icon: TrendingUp, color: "bg-blue-50 text-blue-600", desc: "Scale your operations" },
  { name: "Investment Planning", icon: Wallet, color: "bg-amber-50 text-amber-600", desc: "Smart investment guidance" },
  { name: "Market Research", icon: Search, color: "bg-cyan-50 text-cyan-600", desc: "Understand your market" },
  { name: "Financial Planning", icon: Target, color: "bg-violet-50 text-violet-600", desc: "Budget & cash flow" },
  { name: "Business Automation", icon: Cpu, color: "bg-indigo-50 text-indigo-600", desc: "Streamline with tech" },
  { name: "Digital Transformation", icon: Sparkles, color: "bg-pink-50 text-pink-600", desc: "Go digital end-to-end" },
  { name: "Franchise Guidance", icon: Handshake, color: "bg-orange-50 text-orange-600", desc: "Find the right franchise" },
  { name: "Government Subsidies", icon: Banknote, color: "bg-teal-50 text-teal-600", desc: "Claim available subsidies" },
  { name: "Business Loan", icon: Banknote, color: "bg-red-50 text-red-600", desc: "Funding assistance" },
];

const MEETING_OPTIONS = [
  { value: "Online", label: "Online Meeting", icon: Cpu },
  { value: "Offline", label: "In-Person Meeting", icon: Lightbulb },
  { value: "Video Call", label: "Video Call", icon: Sparkles },
];

export default function ConsultancyBooking() {
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [form, setForm] = useState({ client_name: "", client_phone: "", client_email: "", budget: "", location: "", timeline: "", description: "" });
  const [meeting, setMeeting] = useState("Online");
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  const handleSubmit = async () => {
    if (!form.client_name || !form.client_phone || !selectedGoal) return;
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
      service_type: selectedGoal,
      category: "Consultancy",
      meeting_preference: meeting,
      document_urls: JSON.stringify(docUrls),
      status: "New",
    });

    setSubmitting(false);
    setBooked(true);
  };

  if (booked) {
    return (
      <div className="animate-fade-in min-h-[70vh] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><CheckCircle2 size={32} className="text-green-500" /></div>
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-2">Consultation Booked!</h2>
          <p className="text-sm text-gray-500 mb-4">Your <strong>{selectedGoal}</strong> consultation request has been received.</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left space-y-2">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Request ID:</span><span className="font-bold text-[#0a3d2e]">CON-{Date.now().toString().slice(-8)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Meeting Type:</span><span className="font-medium text-gray-700">{meeting}</span></div>
          </div>
          <p className="text-xs text-gray-400 mb-6">Our consultant will contact you within 24 hours to schedule your session.</p>
          <Link to="/dashboard" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <h1 className="font-heading text-2xl font-bold text-white">💡 Business Consultancy</h1>
        <p className="text-sm text-white/60 mt-1">Expert guidance for your business journey</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto">
        {!selectedGoal ? (
          <>
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Choose your goal</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {GOALS.map(g => (
                <button key={g.name} onClick={() => setSelectedGoal(g.name)}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center hover:shadow-md hover:-translate-y-0.5 transition-all group">
                  <div className={`w-12 h-12 ${g.color} rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}><g.icon size={22} /></div>
                  <p className="text-xs font-medium text-gray-700">{g.name}</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="animate-fade-in">
            <button onClick={() => setSelectedGoal(null)} className="text-sm text-gray-500 hover:text-gray-700 mb-3">← Choose different goal</button>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-50">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center"><Lightbulb size={18} className="text-green-600" /></div>
                <div><h2 className="font-heading font-bold text-gray-800">{selectedGoal}</h2><p className="text-xs text-gray-400">Fill in the form below</p></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input placeholder="Your Name *" value={form.client_name} onChange={e => setForm({...form, client_name: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input placeholder="Phone *" value={form.client_phone} onChange={e => setForm({...form, client_phone: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input placeholder="Email" value={form.client_email} onChange={e => setForm({...form, client_email: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2" />
                <input placeholder="Budget (e.g. ₹5-10 lakhs)" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input placeholder="Location (e.g. Bangalore)" value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input placeholder="Timeline (e.g. 3 months)" value={form.timeline} onChange={e => setForm({...form, timeline: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2" />
                <textarea placeholder="Tell us about your business goals..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none md:col-span-2 resize-none" />
              </div>

              {/* Meeting preference */}
              <div>
                <p className="text-xs text-gray-500 font-medium mb-2">Meeting Preference</p>
                <div className="grid grid-cols-3 gap-2">
                  {MEETING_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => setMeeting(opt.value)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${meeting === opt.value ? "border-[#0a3d2e] bg-green-50" : "border-gray-100 hover:border-gray-300"}`}>
                      <opt.icon size={18} className={meeting === opt.value ? "text-[#0a3d2e]" : "text-gray-400"} />
                      <span className={`text-xs font-medium ${meeting === opt.value ? "text-[#0a3d2e]" : "text-gray-500"}`}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Document upload */}
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-5 cursor-pointer hover:border-[#0a3d2e] transition-colors">
                <Upload size={20} className="text-gray-400 mb-1" />
                <span className="text-xs text-gray-500">Upload business documents (optional)</span>
                <input type="file" multiple className="hidden" onChange={e => setDocuments(Array.from(e.target.files))} />
              </label>
              {documents.length > 0 && <p className="text-xs text-gray-500">{documents.length} file(s) selected</p>}

              <button onClick={handleSubmit} disabled={submitting || !form.client_name || !form.client_phone}
                className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                {submitting ? "Booking..." : "Book Consultation"} {!submitting && <ArrowRight size={15} />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
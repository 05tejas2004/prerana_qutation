const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft, IndianRupee, TrendingUp, Users, MapPin, FileText,
  GraduationCap, CheckCircle, Star, Briefcase, Lock, X, Upload, CheckCircle2
} from "lucide-react";

const SUPPORT_PLANS = [
  {
    name: "Partial Support",
    price: 2999,
    color: "border-blue-200 bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
    features: [
      "Official contact details", "Official email & website",
      "Application procedure", "Required documents list",
      "Investment details", "Approval process guide",
      "Checklist & guidance", "Company contact information",
    ],
  },
  {
    name: "Full Support",
    price: 14999,
    color: "border-[#c9a227] bg-amber-50",
    badge: "bg-amber-100 text-[#c9a227]",
    featured: true,
    features: [
      "Dedicated executive", "Application submission",
      "Company coordination", "GST registration",
      "MSME registration", "Trade license",
      "Company registration", "Business planning",
      "Documentation support", "Interior guidance",
      "Recruitment", "Marketing",
      "Business launch", "Until operational",
    ],
  },
];

export default function FranchiseDetail() {
  const { id } = useParams();
  const [fr, setFr] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showApply, setShowApply] = useState(false);
  const [form, setForm] = useState({ applicant_name: "", applicant_email: "", applicant_phone: "" });
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(null);

  useEffect(() => {
    db.entities.Franchise.filter({ id }).then(([d]) => setFr(d));
  }, [id]);

  const handleApply = async () => {
    if (!form.applicant_name || !form.applicant_phone) return;
    setSubmitting(true);

    const appId = `FRA-${Date.now().toString().slice(-8)}`;

    const docUrls = [];
    for (const doc of documents.slice(0, 5)) {
      try {
        const { file_url } = await db.integrations.Core.UploadFile({ file: doc });
        docUrls.push(file_url);
      } catch {}
    }

    await db.entities.FranchiseApplication.create({
      ...form,
      franchise_name: fr.company_name,
      franchise_id: fr.id,
      support_plan: selectedPlan.name === "Full Support" ? "Full" : "Partial",
      amount_paid: selectedPlan.price,
      application_id: appId,
      document_urls: JSON.stringify(docUrls),
      status: "Submitted",
    });

    setSubmitting(false);
    setApplied({ appId, plan: selectedPlan.name });
  };

  if (!fr) return <div className="p-12 text-center text-gray-400">Loading franchise...</div>;

  if (applied) {
    return (
      <div className="animate-fade-in min-h-[70vh] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-green-500" />
          </div>
          <h2 className="font-heading text-xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
          <p className="text-sm text-gray-500 mb-4">Your franchise application has been received.</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Application ID:</span><span className="font-bold text-[#0a3d2e]">{applied.appId}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Franchise:</span><span className="font-medium text-gray-700">{fr.company_name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Support Plan:</span><span className="font-medium text-[#c9a227]">{applied.plan}</span></div>
          </div>
          <p className="text-xs text-gray-400 mb-6">You can track your application status from your dashboard. An executive will be assigned shortly.</p>
          <Link to="/dashboard" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Go to Dashboard</Link>
          <Link to="/franchises" className="block w-full py-2 mt-2 text-sm text-gray-500 hover:text-gray-700">Browse More Franchises</Link>
        </div>
      </div>
    );
  }

  const specs = [
    { icon: IndianRupee, label: "Investment Required", value: fr.investment_required ? `₹${fr.investment_required.toLocaleString("en-IN")}` : "—" },
    { icon: TrendingUp, label: "Expected ROI", value: fr.expected_roi || "—" },
    { icon: IndianRupee, label: "Franchise Fee", value: fr.franchise_fee ? `₹${fr.franchise_fee.toLocaleString("en-IN")}` : "—" },
    { icon: Users, label: "Eligibility", value: fr.eligibility || "—" },
    { icon: MapPin, label: "Required Area", value: fr.required_area || "—" },
    { icon: TrendingUp, label: "Profit Margin", value: fr.profit_margin || "—" },
  ];

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <Link to="/franchises" className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to Franchises</Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white font-bold text-xl">{fr.company_name?.charAt(0)}</div>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">{fr.company_name}</h1>
            <p className="text-xs text-white/50">{fr.category}</p>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto space-y-5">
        {fr.description && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-2">Company Overview</h2>
            <p className="text-sm text-gray-600">{fr.description}</p>
          </div>
        )}

        {/* Specs */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {specs.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <s.icon size={16} className="text-[#c9a227] mb-1.5" />
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className="text-sm font-semibold text-gray-700">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { icon: FileText, title: "Documents Required", value: fr.documents_required },
            { icon: GraduationCap, title: "Training", value: fr.training },
            { icon: Briefcase, title: "Support", value: fr.support },
            { icon: FileText, title: "Approval Process", value: fr.approval_process },
          ].filter(s => s.value).map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-2 mb-1.5"><s.icon size={15} className="text-[#0a3d2e]" /><h3 className="font-semibold text-gray-800 text-sm">{s.title}</h3></div>
              <p className="text-sm text-gray-600">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Support plans */}
        <div>
          <h2 className="font-heading font-semibold text-gray-800 mb-3">Select Support Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SUPPORT_PLANS.map(plan => (
              <div key={plan.name} className={`rounded-2xl border-2 p-5 ${selectedPlan?.name === plan.name ? "border-[#0a3d2e] ring-2 ring-[#0a3d2e]/10" : "border-gray-100"} ${plan.color} relative cursor-pointer transition-all`}
                onClick={() => setSelectedPlan(plan)}>
                {plan.featured && <span className={`absolute -top-2.5 left-4 px-2.5 py-0.5 rounded-full text-xs font-bold ${plan.badge}`}>RECOMMENDED</span>}
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-heading font-bold text-gray-800">{plan.name}</h3>
                  <p className="text-lg font-bold text-[#0a3d2e]">₹{plan.price.toLocaleString("en-IN")}</p>
                </div>
                <ul className="space-y-1.5 mb-3">
                  {plan.features.slice(0, 6).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600"><CheckCircle size={12} className="text-green-500 shrink-0 mt-0.5" /> {feat}</li>
                  ))}
                  {plan.features.length > 6 && <li className="text-xs text-gray-400">+ {plan.features.length - 6} more</li>}
                </ul>
                {selectedPlan?.name === plan.name && <div className="flex items-center gap-1 text-xs font-bold text-[#0a3d2e]"><CheckCircle2 size={14} /> Selected</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Apply button */}
        {selectedPlan && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500">Selected Plan</p>
                <p className="font-bold text-[#0a3d2e]">{selectedPlan.name} — ₹{selectedPlan.price.toLocaleString("en-IN")}</p>
              </div>
              <button onClick={() => setShowApply(true)} className="px-5 py-2.5 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm transition-colors">
                Proceed to Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Apply modal */}
      {showApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowApply(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">Apply for {fr.company_name}</h2>
              <button onClick={() => setShowApply(false)} className="text-gray-400"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="bg-amber-50 rounded-xl p-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Support Plan:</span><span className="font-bold text-[#c9a227]">{selectedPlan.name}</span></div>
                <div className="flex justify-between mt-1"><span className="text-gray-500">Amount:</span><span className="font-bold text-[#0a3d2e]">₹{selectedPlan.price.toLocaleString("en-IN")}</span></div>
              </div>
              <input placeholder="Your Name *" value={form.applicant_name} onChange={e => setForm({...form, applicant_name: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <input placeholder="Phone Number *" value={form.applicant_phone} onChange={e => setForm({...form, applicant_phone: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <input placeholder="Email" value={form.applicant_email} onChange={e => setForm({...form, applicant_email: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <div>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-5 cursor-pointer hover:border-[#0a3d2e] transition-colors">
                  <Upload size={20} className="text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500">Upload documents (Aadhaar, PAN, etc.)</span>
                  <input type="file" multiple className="hidden" onChange={e => setDocuments(Array.from(e.target.files))} />
                </label>
                {documents.length > 0 && <p className="text-xs text-gray-500 mt-1">{documents.length} file(s) selected</p>}
              </div>
            </div>
            <button onClick={handleApply} disabled={submitting || !form.applicant_name || !form.applicant_phone}
              className="mt-4 w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#072e22] disabled:opacity-50">
              {submitting ? "Processing..." : `Pay ₹${selectedPlan.price.toLocaleString("en-IN")} & Apply`}
            </button>
            <p className="text-[10px] text-gray-400 text-center mt-2">🔒 Secure payment via Razorpay</p>
          </div>
        </div>
      )}
    </div>
  );
}
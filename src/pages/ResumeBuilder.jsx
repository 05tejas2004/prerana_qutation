const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  FileText, Plus, ArrowLeft, ArrowRight, CheckCircle2, Sparkles,
  Loader, Printer, Trash2, User, GraduationCap, Briefcase, Award,
  Languages, Eye, Edit
} from "lucide-react";

const TEMPLATES = [
  { id: "professional", name: "Professional", color: "from-blue-500 to-indigo-600" },
  { id: "modern", name: "Modern", color: "from-violet-500 to-purple-600" },
  { id: "classic", name: "Classic", color: "from-gray-600 to-gray-800" },
  { id: "creative", name: "Creative", color: "from-amber-500 to-orange-600" },
];

const RESUME_TYPES = ["Fresher", "Experienced", "Government Jobs", "Private Jobs", "Software", "Engineering", "Medical", "Teaching", "Management", "Sales", "Marketing", "Finance", "International Jobs"];

const STEPS = [
  { label: "Profile", icon: User },
  { label: "Education", icon: GraduationCap },
  { label: "Experience", icon: Briefcase },
  { label: "Skills & More", icon: Award },
  { label: "Template", icon: Sparkles },
];

export default function ResumeBuilder() {
  const [resumes, setResumes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [step, setStep] = useState(0);
  const [optimizing, setOptimizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", job_title: "", summary: "",
    education: "", experience: "", projects: "", skills: "", certifications: "",
    achievements: "", languages: "", references: "", template: "professional", resume_type: "Experienced",
    ai_optimized: false, resume_score: 0,
  });

  const loadResumes = () => db.entities.Resume.list("-created_date", 50).then(setResumes);
  useEffect(() => { loadResumes(); }, []);

  const startNew = () => {
    setForm({ full_name: "", email: "", phone: "", job_title: "", summary: "", education: "", experience: "", projects: "", skills: "", certifications: "", achievements: "", languages: "", references: "", template: "professional", resume_type: "Experienced", ai_optimized: false, resume_score: 0 });
    setEditingId(null);
    setShowForm(true);
    setStep(0);
    setPreview(false);
  };

  const editResume = (r) => {
    setForm(r);
    setEditingId(r.id);
    setShowForm(true);
    setStep(0);
    setPreview(false);
  };

  const f = (key) => ({ value: form[key] || "", onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  const aiOptimize = async () => {
    setOptimizing(true);
    try {
      const res = await db.integrations.Core.InvokeLLM({
        prompt: `You are a professional resume writer. Optimize the following resume content for maximum impact and ATS compatibility. Improve the summary, make skills more impactful, and enhance the experience description. Return optimized versions.\n\nName: ${form.full_name}\nJob Title: ${form.job_title}\nSummary: ${form.summary}\nSkills: ${form.skills}\nExperience: ${form.experience}\nResume Type: ${form.resume_type}`,
        response_json_schema: {
          type: "object",
          properties: {
            optimized_summary: { type: "string" },
            optimized_skills: { type: "string" },
            optimized_experience: { type: "string" },
            resume_score: { type: "number" },
            suggestions: { type: "string" }
          }
        }
      });
      setForm(p => ({
        ...p,
        summary: res.optimized_summary || p.summary,
        skills: res.optimized_skills || p.skills,
        experience: res.optimized_experience || p.experience,
        ai_optimized: true,
        resume_score: res.resume_score || 0,
      }));
    } catch {}
    setOptimizing(false);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editingId) {
      await db.entities.Resume.update(editingId, form);
    } else {
      const created = await db.entities.Resume.create(form);
      setEditingId(created.id);
    }
    setSaving(false);
    await loadResumes();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resume?")) return;
    await db.entities.Resume.delete(id);
    loadResumes();
  };

  // ===== PREVIEW VIEW =====
  if (preview) {
    return (
      <div className="animate-fade-in">
        <style>{`@media print { body * { visibility: hidden; } #resumePreview, #resumePreview * { visibility: visible; } #resumePreview { position: absolute; left: 0; top: 0; width: 100%; } .no-print { display: none !important; } @page { margin: 12mm; size: A4; } }`}</style>
        <div className="no-print bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <button onClick={() => setPreview(false)} className="flex items-center gap-1 text-white/70 hover:text-white text-sm"><ArrowLeft size={15} /> Back to Edit</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold"><Printer size={15} /> Print / Save PDF</button>
        </div>
        <div className="bg-gray-100 py-8 px-4">
          <div id="resumePreview" className="bg-white max-w-3xl mx-auto shadow-lg p-8" style={{ fontFamily: "Arial, sans-serif" }}>
            <div className="border-b-2 border-[#0a3d2e] pb-4 mb-4">
              <h1 className="text-2xl font-bold text-[#0a3d2e]">{form.full_name || "Your Name"}</h1>
              <p className="text-sm text-gray-600">{form.job_title}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                {form.email && <span>✉ {form.email}</span>}
                {form.phone && <span>📞 {form.phone}</span>}
              </div>
            </div>
            {form.summary && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Summary</h2><p className="text-sm text-gray-700">{form.summary}</p></div>}
            {form.experience && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Experience</h2><p className="text-sm text-gray-700 whitespace-pre-line">{form.experience}</p></div>}
            {form.education && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Education</h2><p className="text-sm text-gray-700 whitespace-pre-line">{form.education}</p></div>}
            {form.projects && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Projects</h2><p className="text-sm text-gray-700 whitespace-pre-line">{form.projects}</p></div>}
            {form.skills && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Skills</h2><p className="text-sm text-gray-700">{form.skills}</p></div>}
            {form.certifications && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Certifications</h2><p className="text-sm text-gray-700">{form.certifications}</p></div>}
            {form.achievements && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Achievements</h2><p className="text-sm text-gray-700">{form.achievements}</p></div>}
            {form.languages && <div className="mb-4"><h2 className="text-sm font-bold text-[#0a3d2e] uppercase mb-1">Languages</h2><p className="text-sm text-gray-700">{form.languages}</p></div>}
          </div>
        </div>
      </div>
    );
  }

  // ===== FORM VIEW =====
  if (showForm) {
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
          <button onClick={() => setShowForm(false)} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to Resumes</button>
          <h1 className="font-heading text-xl font-bold text-white">{editingId ? "Edit Resume" : "Create Resume"}</h1>
          <div className="flex items-center gap-2 mt-3">
            {STEPS.map((s, i) => (
              <React.Fragment key={i}>
                <button onClick={() => setStep(i)} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${step === i ? "bg-[#c9a227] text-white" : step > i ? "bg-white/10 text-white/80" : "text-white/40"}`}>
                  <s.icon size={13} /> {s.label}
                </button>
                {i < STEPS.length - 1 && <span className="text-white/20">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {step === 0 && (
              <div className="space-y-3">
                <h2 className="font-heading font-semibold text-gray-800 mb-3">Profile Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input {...f("full_name")} placeholder="Full Name *" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                  <input {...f("job_title")} placeholder="Job Title" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                  <input {...f("email")} placeholder="Email" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                  <input {...f("phone")} placeholder="Phone" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                  <select {...f("resume_type")} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none md:col-span-2">
                    {RESUME_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <textarea {...f("summary")} placeholder="Professional Summary" rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
                <button onClick={aiOptimize} disabled={optimizing} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50">
                  {optimizing ? <><Loader size={15} className="animate-spin" /> AI Optimizing...</> : <><Sparkles size={15} /> AI Optimize Summary & Skills</>}
                </button>
                {form.ai_optimized && <div className="bg-green-50 rounded-xl p-3 text-xs text-green-700 flex items-center gap-2"><CheckCircle2 size={14} /> AI optimized! Resume score: {form.resume_score}/100</div>}
              </div>
            )}
            {step === 1 && (
              <div className="space-y-3">
                <h2 className="font-heading font-semibold text-gray-800 mb-3">Education</h2>
                <textarea {...f("education")} placeholder="Enter your education details (one per line):&#10;B.Tech Computer Science, XYZ University, 2018-2022&#10;12th, ABC College, 2018" rows={6} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-3">
                <h2 className="font-heading font-semibold text-gray-800 mb-3">Experience & Projects</h2>
                <textarea {...f("experience")} placeholder="Work experience (one per line):&#10;Software Engineer, ABC Corp, 2022-Present&#10;- Developed web applications using React" rows={5} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
                <textarea {...f("projects")} placeholder="Notable projects (optional)" rows={4} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-3">
                <h2 className="font-heading font-semibold text-gray-800 mb-3">Skills & Additional</h2>
                <textarea {...f("skills")} placeholder="Skills (comma separated): React, Node.js, Python, ..." rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
                <input {...f("certifications")} placeholder="Certifications (optional)" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...f("achievements")} placeholder="Achievements (optional)" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <input {...f("languages")} placeholder="Languages (e.g. English, Hindi, Kannada)" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
                <textarea {...f("references")} placeholder="References (optional)" rows={2} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none resize-none" />
              </div>
            )}
            {step === 4 && (
              <div className="space-y-3">
                <h2 className="font-heading font-semibold text-gray-800 mb-3">Choose Template</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => setForm(p => ({ ...p, template: t.id }))}
                      className={`p-4 rounded-2xl border-2 transition-all ${form.template === t.id ? "border-[#0a3d2e] ring-2 ring-[#0a3d2e]/10" : "border-gray-100"}`}>
                      <div className={`w-full h-20 rounded-xl bg-gradient-to-br ${t.color} mb-2`} />
                      <p className="text-xs font-medium text-gray-700">{t.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-50">
              <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="flex items-center gap-1 px-4 py-2 text-sm text-gray-500 disabled:opacity-30"><ArrowLeft size={14} /> Back</button>
              <div className="flex gap-2">
                <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-[#0a3d2e] text-white rounded-xl text-sm font-medium hover:bg-[#072e22] disabled:opacity-50">{saving ? "Saving..." : "Save"}</button>
                {step < STEPS.length - 1 ? (
                  <button onClick={() => setStep(s => s + 1)} className="flex items-center gap-1 px-4 py-2 bg-[#c9a227] text-white rounded-xl text-sm font-medium hover:bg-[#b8931f]">Next <ArrowRight size={14} /></button>
                ) : (
                  <button onClick={() => setPreview(true)} className="flex items-center gap-1 px-4 py-2 bg-[#c9a227] text-white rounded-xl text-sm font-medium hover:bg-[#b8931f]"><Eye size={14} /> Preview & Export</button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== LIST VIEW =====
  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center"><FileText size={24} className="text-[#c9a227]" /></div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-white">📄 Resume Builder</h1>
              <p className="text-sm text-white/60 mt-0.5">Create professional, ATS-friendly resumes with AI</p>
            </div>
          </div>
          <button onClick={startNew} className="flex items-center gap-2 px-4 py-2.5 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold"><Plus size={16} /> New Resume</button>
        </div>
      </div>
      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto">
        {resumes.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400 mb-4">No resumes yet. Create your first professional resume.</p>
            <button onClick={startNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold"><Plus size={16} /> Create Resume</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.map(r => (
              <div key={r.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-800">{r.full_name}</h3>
                    <p className="text-xs text-gray-400">{r.job_title || "No title"}</p>
                  </div>
                  {r.ai_optimized && <span className="px-2 py-0.5 bg-violet-50 text-violet-600 rounded-full text-xs font-medium flex items-center gap-1"><Sparkles size={10} /> AI</span>}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                  <span>{r.resume_type}</span>
                  {r.resume_score > 0 && <span className="text-green-600 font-medium">Score: {r.resume_score}/100</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editResume(r)} className="flex-1 flex items-center justify-center gap-1 py-2 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50"><Edit size={12} /> Edit</button>
                  <button onClick={() => { setForm(r); setEditingId(r.id); setPreview(true); }} className="flex-1 flex items-center justify-center gap-1 py-2 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50"><Eye size={12} /> Preview</button>
                  <button onClick={() => handleDelete(r.id)} className="p-2 border border-gray-200 rounded-lg text-red-400 hover:bg-red-50"><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
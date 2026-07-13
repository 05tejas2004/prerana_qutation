const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Link } from "react-router-dom";

import { ASSESSMENTS } from "@/lib/serviceData";
import { Rocket, Handshake, Banknote, Factory, Sparkles, Building2, Cpu, TrendingUp, ArrowLeft, ArrowRight, Gauge, CheckCircle2, Lightbulb, Loader } from "lucide-react";

const ICONS = { Rocket, Handshake, Banknote, Factory, Sparkles, Building2, Cpu, TrendingUp };

export default function Assessments() {
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const startAssessment = (a) => { setSelected(a); setAnswers({}); setResult(null); };
  const back = () => { setSelected(null); setResult(null); };

  const submit = async () => {
    setAnalyzing(true);
    try {
      const prompt = `You are a business assessment expert. A user has taken the "${selected.title}" assessment. Here are their answers:\n${selected.questions.map((q, i) => `Q: ${q.q}\nA: ${answers[i] || "Not answered"}`).join("\n\n")}\n\nProvide a score from 0-100, a brief analysis (2-3 sentences), and 3 recommended services from: MSME Registration, GST Registration, Trademark Registration, ISO Certification, Company Registration, Loan Assistance, Business Registration, Startup India, Mudra Loan, GeM Registration, Website Development, Digital Marketing, Business Plan, Import Export Code.`;

      const res = await db.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            score: { type: "number" },
            analysis: { type: "string" },
            recommendations: { type: "array", items: { type: "string" } },
            level: { type: "string" }
          }
        }
      });
      setResult(res);
    } catch {
      setResult({ score: 0, analysis: "Unable to analyze at this time. Please try again.", recommendations: [], level: "Error" });
    }
    setAnalyzing(false);
  };

  // Result view
  if (result) {
    const score = result.score || 0;
    const scoreColor = score >= 75 ? "text-green-500" : score >= 50 ? "text-amber-500" : "text-red-500";
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
          <button onClick={back} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to Assessments</button>
          <h1 className="font-heading text-xl font-bold text-white">{selected.title} — Results</h1>
        </div>
        <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="w-32 h-32 -rotate-90">
                <circle cx="64" cy="64" r="56" fill="none" stroke="#f0f0f0" strokeWidth="8" />
                <circle cx="64" cy="64" r="56" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 56}`} strokeDashoffset={`${2 * Math.PI * 56 * (1 - score / 100)}`} className={scoreColor} />
              </svg>
              <div className="absolute"><p className={`text-3xl font-bold ${scoreColor}`}>{score}</p><p className="text-xs text-gray-400">out of 100</p></div>
            </div>
            <h2 className="font-heading text-lg font-bold text-gray-800 mb-2">{result.level || "Assessment Complete"}</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">{result.analysis}</p>
            {result.recommendations && result.recommendations.length > 0 && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
                <p className="text-xs font-semibold text-gray-600 uppercase mb-2 flex items-center gap-1"><Lightbulb size={14} className="text-[#c9a227]" /> Recommended Services</p>
                <div className="flex flex-wrap gap-2">
                  {result.recommendations.map((r, i) => (
                    <Link key={i} to="/welcome" className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-600 hover:border-[#0a3d2e] hover:text-[#0a3d2e]">{r}</Link>
                  ))}
                </div>
              </div>
            )}
            <Link to="/welcome" className="block w-full py-3 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Explore Recommended Services</Link>
            <button onClick={back} className="block w-full py-2 mt-2 text-sm text-gray-500 hover:text-gray-700">Take Another Assessment</button>
          </div>
        </div>
      </div>
    );
  }

  // Questionnaire view
  if (selected) {
    const allAnswered = selected.questions.every((_, i) => answers[i]);
    return (
      <div className="animate-fade-in">
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
          <button onClick={back} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2"><ArrowLeft size={15} /> Back to Assessments</button>
          <h1 className="font-heading text-xl font-bold text-white">{selected.title}</h1>
          <p className="text-sm text-white/60 mt-0.5">{selected.description}</p>
        </div>
        <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            {selected.questions.map((q, i) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-700 mb-2">{i + 1}. {q.q}</p>
                <div className="flex flex-col gap-2">
                  {q.options.map((opt, j) => (
                    <button key={j} onClick={() => setAnswers(p => ({ ...p, [i]: opt }))}
                      className={`px-4 py-2.5 rounded-xl border-2 text-sm text-left transition-all ${answers[i] === opt ? "border-[#0a3d2e] bg-green-50 text-[#0a3d2e]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={submit} disabled={!allAnswered || analyzing}
              className="w-full py-3 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {analyzing ? <><Loader size={16} className="animate-spin" /> AI Analyzing...</> : <>Get AI Assessment <ArrowRight size={16} /></>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center"><Gauge size={24} className="text-[#c9a227]" /></div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">📋 Assessments & Eligibility</h1>
            <p className="text-sm text-white/60 mt-0.5">AI-powered assessments to evaluate your business readiness</p>
          </div>
        </div>
      </div>
      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
          <Sparkles size={20} className="text-[#c9a227] shrink-0 mt-0.5" />
          <div><p className="text-sm font-medium text-[#c9a227]">AI-Powered Analysis</p><p className="text-xs text-gray-600 mt-1">Answer a few questions and our AI will analyze your responses, generate a score, and recommend suitable services.</p></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ASSESSMENTS.map(a => {
            const Icon = ICONS[a.icon] || Gauge;
            return (
              <button key={a.key} onClick={() => startAssessment(a)}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Icon size={22} className="text-[#c9a227]" />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm mb-1">{a.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-3">{a.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400">{a.questions.length} questions</span>
                  <span className="flex items-center gap-1 text-xs font-bold text-[#0a3d2e]">Start <ArrowRight size={13} /></span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
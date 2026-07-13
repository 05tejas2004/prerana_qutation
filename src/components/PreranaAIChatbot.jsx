const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Sparkles, X, Send, Mic, Trash2, Download, Globe, ChevronRight } from "lucide-react";

const SUGGESTED_QUESTIONS = [
  { text: "🏡 I want to buy a property", keywords: ["buy", "property", "land", "house", "plot", "apartment"], path: "/properties" },
  { text: "🏠 I want to sell my property", keywords: ["sell", "property", "land", "house"], path: "/sell-property" },
  { text: "🤝 I need a franchise", keywords: ["franchise", "brand", "business partner"], path: "/franchises" },
  { text: "🏢 Start my business", keywords: ["start", "business", "new business", "entrepreneur"], path: "/consultation" },
  { text: "📈 MSME Registration", keywords: ["msme", "udyam", "small business"], path: "/msme" },
  { text: "📄 GST Registration", keywords: ["gst", "tax"], path: "/registrations" },
  { text: "🌍 Import Export", keywords: ["import", "export", "iec", "trade", "shipping"], path: "/import-export" },
  { text: "📦 Raw Material Purchase", keywords: ["raw", "material", "supplier", "buy material"], path: "/marketplace" },
  { text: "📄 Resume Builder", keywords: ["resume", "cv", "ats"], path: "/resume-builder" },
  { text: "📅 Book Consultation", keywords: ["consult", "appointment", "meeting", "book"], path: "/consultation" },
  { text: "📞 Contact Support", keywords: ["contact", "support", "help", "phone", "email"], path: null },
  { text: "💳 Payment Help", keywords: ["payment", "pay", "invoice", "receipt"], path: "/dashboard" },
];

const LANGUAGES = [
  { code: "en", label: "English", greeting: "🙏 Namaskara! Welcome to Prerana One. How can I help you today?" },
  { code: "kn", label: "ಕನ್ನಡ", greeting: "🙏 ನಮಸ್ಕಾರ! ಪ್ರೇರಣಾ ಒನ್ಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?" },
  { code: "hi", label: "हिंदी", greeting: "🙏 नमस्कार! प्रेरणा वन में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूँ?" },
];

const SYSTEM_PROMPT = `You are "Prerana AI", a smart business assistant for the Prerana One platform — a comprehensive business and entrepreneurship ecosystem. 

The platform offers these services:
- Property Hub: Buy/sell verified properties. Unlock owner details for ₹199. Properties include residential, commercial, agricultural, industrial.
- Franchise Connectivity: Explore 50+ franchise brands with partial or full support plans.
- Prerana Solutions: Business registrations, licenses & professional services (IT quotations, AMC contracts).
- Business Consultancy: Expert guidance to start, expand, or transform businesses. Book online/offline/video consultations.
- MSME Services: Registration, subsidies, loans & government schemes for MSMEs/Udyam.
- Import & Export: IEC, customs, shipping & international trade services.
- Raw Material Marketplace: Buy/sell raw materials with verified suppliers (GST-verified).
- Registrations & Licensing: GST, PAN, FSSAI, trademark, company registration, trade license, drug license, factory license, GeM, Udyam, professional tax.
- Assessments: AI-powered readiness scores for business, loans & more.
- Resume Builder: Create ATS-friendly resumes with AI optimization.
- Career Services: Job search, mock interviews, placement & career counselling.
- Quotation Services: Request IT quotations and AMC contracts.

Contact: Email info@prerana.tech | Phone +91 XXXXX XXXXX | Support available during business hours (9 AM–6 PM, Mon–Sat).

Keep responses concise, friendly, and helpful. If the user wants to use a service, mention they can navigate to it. Respond in the user's language (English, Kannada, or Hindi).`;

export default function PreranaAIChatbot() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("en");
  const [showLangs, setShowLangs] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const currentLang = LANGUAGES.find(l => l.code === lang);

  useEffect(() => {
    // Load chat history from sessionStorage
    const saved = sessionStorage.getItem("prerana_ai_chat");
    if (saved) {
      try { setMessages(JSON.parse(saved)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem("prerana_ai_chat", JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Smart navigation based on keywords
  const findNavigation = (text) => {
    const lower = text.toLowerCase();
    for (const q of SUGGESTED_QUESTIONS) {
      if (q.path && q.keywords.some(k => lower.includes(k))) {
        return q;
      }
    }
    return null;
  };

  const handleSend = async (text) => {
    const message = text || input.trim();
    if (!message || loading) return;

    const userMsg = { role: "user", content: message };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    // Check for smart navigation
    const nav = findNavigation(message);

    try {
      const response = await db.integrations.Core.InvokeLLM({
        prompt: `${SYSTEM_PROMPT}\n\nUser language: ${currentLang.label}\nUser question: ${message}`,
      });

      const aiMsg = { role: "assistant", content: response };
      if (nav && nav.path) {
        aiMsg.navigation = { label: nav.text.replace(/^[^\s]+\s/, ""), path: nav.path };
      }
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      // Fallback: still provide navigation if matched
      const fallback = nav && nav.path
        ? `I can help with that! Let me take you to the right page.`
        : "I'm having trouble connecting right now. Please try again or browse our services from the menu.";
      const aiMsg = { role: "assistant", content: fallback };
      if (nav && nav.path) aiMsg.navigation = { label: nav.text.replace(/^[^\s]+\s/, ""), path: nav.path };
      setMessages(prev => [...prev, aiMsg]);
    }
    setLoading(false);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in your browser.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  };

  const clearChat = () => {
    setMessages([]);
    sessionStorage.removeItem("prerana_ai_chat");
  };

  const downloadChat = () => {
    const text = messages.map(m => `${m.role === "user" ? "You" : "Prerana AI"}: ${m.content}`).join("\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prerana-ai-chat.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const isAdmin = user && ["super_admin", "admin", "staff"].includes(user.role);
  // Only show for non-admin users
  if (isAdmin) return null;

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 left-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group"
          title="Prerana AI Assistant"
        >
          <div className="absolute inset-0 rounded-full bg-[#c9a227] animate-ping opacity-20" />
          <Sparkles size={28} className="text-[#c9a227] relative z-10" />
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 left-6 z-50 w-[calc(100vw-3rem)] max-w-md h-[600px] max-h-[calc(100vh-3rem)] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Sparkles size={20} className="text-[#c9a227]" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-white text-sm">Prerana AI</h3>
                <p className="text-[10px] text-white/50">Your Smart Business Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* Language switcher */}
              <div className="relative">
                <button onClick={() => setShowLangs(!showLangs)} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10" title="Language">
                  <Globe size={16} />
                </button>
                {showLangs && (
                  <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-100 py-1 w-32 z-10">
                    {LANGUAGES.map(l => (
                      <button key={l.code} onClick={() => { setLang(l.code); setShowLangs(false); }}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${lang === l.code ? "text-[#0a3d2e] font-semibold" : "text-gray-600"}`}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={clearChat} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10" title="Clear chat"><Trash2 size={16} /></button>
              <button onClick={downloadChat} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10" title="Download chat"><Download size={16} /></button>
              <button onClick={() => setOpen(false)} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X size={18} /></button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50/50">
            {messages.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">🙏</div>
                <p className="text-sm font-semibold text-gray-700">{currentLang.greeting}</p>
                <p className="text-xs text-gray-400 mt-2 mb-4">Here are some things I can help with:</p>
                <div className="grid grid-cols-1 gap-2 text-left">
                  {SUGGESTED_QUESTIONS.slice(0, 6).map((q, i) => (
                    <button key={i} onClick={() => handleSend(q.text.replace(/^[^\s]+\s/, ""))}
                      className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-600 hover:border-[#0a3d2e] hover:text-[#0a3d2e] transition-colors">
                      <ChevronRight size={12} className="text-[#c9a227]" /> {q.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === "user" ? "bg-[#0a3d2e] text-white rounded-br-md" : "bg-white border border-gray-200 text-gray-700 rounded-bl-md shadow-sm"}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.navigation && (
                      <button onClick={() => { navigate(msg.navigation.path); setOpen(false); }}
                        className="mt-2 flex items-center gap-1.5 px-3 py-1.5 bg-[#c9a227] text-white rounded-lg text-xs font-medium hover:bg-[#b8931f] transition-colors">
                        Go to {msg.navigation.label} <ChevronRight size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-center gap-2">
              <button onClick={handleVoiceInput}
                className={`p-2.5 rounded-xl transition-colors ${listening ? "bg-red-50 text-red-600 animate-pulse" : "bg-gray-50 text-gray-400 hover:bg-gray-100"}`}
                title={listening ? "Stop listening" : "Voice input"}>
                <Mic size={18} />
              </button>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") handleSend(); }}
                placeholder="Type your question..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20"
              />
              <button onClick={() => handleSend()} disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-[#0a3d2e] text-white hover:bg-[#072e22] disabled:opacity-40 transition-colors">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
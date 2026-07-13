import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { X, ArrowRight } from "lucide-react";

const SERVICES = [
  { emoji: "🏡", label: "Property" },
  { emoji: "🏢", label: "Business" },
  { emoji: "🤝", label: "Franchise" },
  { emoji: "📄", label: "Registrations" },
  { emoji: "💼", label: "Consultancy" },
  { emoji: "📈", label: "MSME" },
  { emoji: "🌍", label: "Import Export" },
  { emoji: "📄", label: "Resume" },
];

export default function WelcomePopup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem("prerana_welcome_shown");
    if (!seen && user) {
      setShow(true);
      sessionStorage.setItem("prerana_welcome_shown", "true");
    }
  }, [user]);

  if (!show) return null;

  const userName = user?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "there";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setShow(false)} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-fade-in overflow-hidden">
        {/* Decorative top bar */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#0a3d2e] via-[#c9a227] to-[#0a3d2e]" />

        <button onClick={() => setShow(false)} className="absolute top-4 right-4 text-gray-300 hover:text-gray-500"><X size={20} /></button>

        <div className="text-center">
          <div className="text-5xl mb-3">👋</div>
          <h2 className="font-heading text-2xl font-bold text-gray-800">
            ಸ್ವಾಗತ, <span className="text-[#0a3d2e]">{userName}</span>!
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Welcome to <strong className="text-[#0a3d2e]">Prerana One</strong>.
          </p>
          <p className="text-sm text-gray-400 mt-1">We're here to help you with</p>
        </div>

        {/* Service pills */}
        <div className="flex flex-wrap justify-center gap-2 mt-5">
          {SERVICES.map((s, i) => (
            <span key={i} className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 rounded-full text-xs font-medium text-gray-600 border border-gray-100">
              <span>{s.emoji}</span> {s.label}
            </span>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-5">Click below to explore our services.</p>

        <button
          onClick={() => { setShow(false); navigate("/welcome"); }}
          className="mt-4 w-full py-3 bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          Get Started <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { Settings as SettingsIcon, User, Shield, Bell, Globe, Palette, Moon, Sun } from "lucide-react";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "language", label: "Language", icon: Globe },
];

const LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "hi", name: "Hindi", native: "हिंदी" },
];

export default function Settings() {
  const [active, setActive] = useState("profile");
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState("en");

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">⚙️ Settings</h1>
        <p className="text-sm text-white/60 mt-0.5">Manage your account & preferences</p>
      </div>

      <div className="px-6 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="md:w-52 shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 space-y-0.5">
              {SECTIONS.map(s => (
                <button key={s.id} onClick={() => setActive(s.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${active === s.id ? "bg-[#0a3d2e] text-white" : "text-gray-600 hover:bg-gray-50"}`}>
                  <s.icon size={16} /> {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {active === "profile" && (
              <div className="space-y-4">
                <h2 className="font-heading font-semibold text-gray-800">Profile Information</h2>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] flex items-center justify-center text-white font-bold text-xl">P</div>
                  <button className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Change Photo</button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-xs text-gray-500 mb-1">Full Name</label><input defaultValue="Prerana Admin" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">Email</label><input defaultValue="admin@prerana.tech" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">Phone</label><input defaultValue="+91 XXXXX XXXXX" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">Role</label><input defaultValue="Super Admin" disabled className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50" /></div>
                </div>
                <button className="px-4 py-2 bg-[#0a3d2e] text-white rounded-xl text-sm font-medium hover:bg-[#072e22]">Save Changes</button>
              </div>
            )}

            {active === "security" && (
              <div className="space-y-4">
                <h2 className="font-heading font-semibold text-gray-800">Security Settings</h2>
                <div className="space-y-3">
                  {["Change Password", "Two-Factor Authentication (OTP)", "Login Activity", "API Keys", "Active Sessions"].map(item => (
                    <div key={item} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50">
                      <span className="text-sm text-gray-700">{item}</span>
                      <button className="text-sm text-[#c9a227] hover:underline">Manage →</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {active === "notifications" && (
              <div className="space-y-4">
                <h2 className="font-heading font-semibold text-gray-800">Notification Preferences</h2>
                {["Email Notifications", "SMS Alerts", "WhatsApp Updates", "Push Notifications", "Quotation Status Updates", "Payment Confirmations", "Meeting Reminders"].map(item => (
                  <div key={item} className="flex items-center justify-between p-3 rounded-xl border border-gray-100">
                    <span className="text-sm text-gray-700">{item}</span>
                    <button onClick={e => e.currentTarget.classList.toggle("bg-[#0a3d2e]")} className="w-11 h-6 bg-gray-200 rounded-full relative transition-colors">
                      <span className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {active === "appearance" && (
              <div className="space-y-4">
                <h2 className="font-heading font-semibold text-gray-800">Appearance</h2>
                <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon size={18} className="text-[#0a3d2e]" /> : <Sun size={18} className="text-[#c9a227]" />}
                    <div>
                      <p className="text-sm font-medium text-gray-700">Dark Mode</p>
                      <p className="text-xs text-gray-400">Switch between light and dark theme</p>
                    </div>
                  </div>
                  <button onClick={() => setDarkMode(!darkMode)} className={`w-11 h-6 rounded-full relative transition-colors ${darkMode ? "bg-[#0a3d2e]" : "bg-gray-200"}`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${darkMode ? "translate-x-5" : "left-0.5"}`} />
                  </button>
                </div>
              </div>
            )}

            {active === "language" && (
              <div className="space-y-4">
                <h2 className="font-heading font-semibold text-gray-800">Language Preference</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {LANGUAGES.map(l => (
                    <button key={l.code} onClick={() => setLang(l.code)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${lang === l.code ? "border-[#0a3d2e] bg-green-50" : "border-gray-100 hover:border-gray-300"}`}>
                      <p className="font-medium text-gray-800 text-sm">{l.native}</p>
                      <p className="text-xs text-gray-400">{l.name}</p>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400">More languages coming soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/AuthContext";

import {
  User, Mail, Phone, MapPin, Calendar, Globe, Lock, Building2,
  Save, X, RotateCcw, Camera, Trash2, Eye, Shield, Briefcase,
  Facebook, Twitter, Linkedin, Instagram, FileSignature
} from "lucide-react";

const EMPTY_PROFILE = {
  full_name: "", email: "", phone: "", designation: "", bio: "",
  address: "", city: "", state: "", country: "India", pincode: "",
  date_of_birth: "", gender: "", preferred_language: "English",
  timezone: "Asia/Kolkata", profile_photo: "",
  company_name: "", company_logo: "", gst_number: "", website: "",
  social_facebook: "", social_twitter: "", social_linkedin: "", social_instagram: "",
  signature: "",
};

export default function AdminProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [original, setOriginal] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [previewMode, setPreviewMode] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Load profile from user object (stored via updateMe)
    if (user) {
      const p = {
        ...EMPTY_PROFILE,
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
        designation: user.designation || "",
        bio: user.bio || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        country: user.country || "India",
        pincode: user.pincode || "",
        date_of_birth: user.date_of_birth || "",
        gender: user.gender || "",
        preferred_language: user.preferred_language || "English",
        timezone: user.timezone || "Asia/Kolkata",
        profile_photo: user.profile_photo || "",
        company_name: user.company_name || "",
        company_logo: user.company_logo || "",
        gst_number: user.gst_number || "",
        website: user.website || "",
        social_facebook: user.social_facebook || "",
        social_twitter: user.social_twitter || "",
        social_linkedin: user.social_linkedin || "",
        social_instagram: user.social_instagram || "",
        signature: user.signature || "",
      };
      setProfile(p);
      setOriginal(p);
      setLoading(false);
    }
  }, [user]);

  const f = (key) => ({
    value: profile[key] || "",
    onChange: (e) => { setProfile(p => ({ ...p, [key]: e.target.value })); setSaved(false); },
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      await db.auth.updateMe(profile);
      setOriginal(profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert("Failed to save: " + (err.message || "Unknown error"));
    }
    setSaving(false);
  };

  const handleReset = () => { setProfile(original); setSaved(false); };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      setProfile(p => ({ ...p, profile_photo: file_url }));
    } catch (err) {
      alert("Upload failed: " + (err.message || "Error"));
    }
  };

  const handleDeletePhoto = () => setProfile(p => ({ ...p, profile_photo: "" }));

  const tabs = [
    { key: "personal", label: "Personal", icon: User },
    { key: "company", label: "Company", icon: Building2 },
    { key: "social", label: "Social & Signature", icon: Globe },
  ];

  const inputClass = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d2e]/20 transition-all";
  const labelClass = "block text-xs font-medium text-gray-500 mb-1.5";

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-gray-200 border-t-[#0a3d2e] rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">👤 My Profile</h1>
          <p className="text-sm text-white/60 mt-0.5">Manage your administrator profile and company settings</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPreviewMode(!previewMode)} className="flex items-center gap-1.5 px-3 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10 transition-colors">
            <Eye size={15} /> {previewMode ? "Edit" : "Preview"}
          </button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold disabled:opacity-60 transition-colors">
            <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto">
        {saved && (
          <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2 animate-fade-in">
            ✅ Profile saved successfully! Changes will persist across logins.
          </div>
        )}

        {previewMode ? (
          /* Preview Mode */
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] p-8 text-center">
              {profile.profile_photo ? (
                <img src={profile.profile_photo} className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-white/20 shadow-lg" />
              ) : (
                <div className="w-24 h-24 rounded-full mx-auto bg-white/10 flex items-center justify-center text-3xl font-bold text-white">{(profile.full_name || "A").charAt(0)}</div>
              )}
              <h2 className="font-heading text-xl font-bold text-white mt-4">{profile.full_name || "Admin"}</h2>
              <p className="text-[#c9a227] text-sm font-medium">{profile.designation || "Administrator"}</p>
              <p className="text-white/50 text-xs mt-1">{profile.email}</p>
            </div>
            <div className="p-6 space-y-4">
              {profile.bio && <p className="text-sm text-gray-600 leading-relaxed">{profile.bio}</p>}
              <div className="grid grid-cols-2 gap-4 text-sm">
                {profile.phone && <div><span className="text-gray-400">Phone:</span> {profile.phone}</div>}
                {profile.company_name && <div><span className="text-gray-400">Company:</span> {profile.company_name}</div>}
                {profile.gst_number && <div><span className="text-gray-400">GST:</span> {profile.gst_number}</div>}
                {profile.website && <div><span className="text-gray-400">Website:</span> {profile.website}</div>}
                {profile.address && <div className="col-span-2"><span className="text-gray-400">Address:</span> {profile.address}, {profile.city}, {profile.state} - {profile.pincode}, {profile.country}</div>}
              </div>
              {profile.signature && (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-1">Signature</p>
                  <p className="font-heading text-lg text-[#0a3d2e]">{profile.signature}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Edit Mode */
          <>
            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              {tabs.map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === t.key ? "bg-[#0a3d2e] text-white" : "bg-white text-gray-600 border border-gray-200"}`}>
                  <t.icon size={14} /> {t.label}
                </button>
              ))}
            </div>

            {/* Photo upload */}
            {activeTab === "personal" && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
                <h2 className="font-heading font-semibold text-gray-800 mb-4">Profile Photo</h2>
                <div className="flex items-center gap-4">
                  {profile.profile_photo ? (
                    <img src={profile.profile_photo} className="w-20 h-20 rounded-2xl object-cover shadow-md" />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl font-bold text-gray-400">{(profile.full_name || "A").charAt(0)}</div>
                  )}
                  <div className="flex gap-2">
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 bg-[#0a3d2e] text-white rounded-xl text-sm hover:bg-[#072e22]"><Camera size={14} /> Upload</button>
                    {profile.profile_photo && <button onClick={handleDeletePhoto} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-600 rounded-xl text-sm hover:bg-red-100"><Trash2 size={14} /> Delete</button>}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              {activeTab === "personal" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className={labelClass}>Full Name</label><div className="relative"><User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("full_name")} className={inputClass + " pl-9"} /></div></div>
                    <div><label className={labelClass}>Email</label><div className="relative"><Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("email")} className={inputClass + " pl-9"} /></div></div>
                    <div><label className={labelClass}>Phone</label><div className="relative"><Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("phone")} className={inputClass + " pl-9"} /></div></div>
                    <div><label className={labelClass}>Designation</label><div className="relative"><Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("designation")} className={inputClass + " pl-9"} placeholder="e.g. Chief Administrator" /></div></div>
                    <div><label className={labelClass}>Date of Birth</label><input type="date" {...f("date_of_birth")} className={inputClass} /></div>
                    <div><label className={labelClass}>Gender</label><select {...f("gender")} className={inputClass}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
                    <div><label className={labelClass}>Preferred Language</label><select {...f("preferred_language")} className={inputClass}><option>English</option><option>ಕನ್ನಡ (Kannada)</option><option>हिंदी (Hindi)</option></select></div>
                    <div><label className={labelClass}>Timezone</label><select {...f("timezone")} className={inputClass}><option>Asia/Kolkata</option><option>Asia/Dubai</option><option>America/New_York</option><option>Europe/London</option></select></div>
                  </div>
                  <div><label className={labelClass}>Bio</label><textarea {...f("bio")} rows={3} className={inputClass + " resize-none"} placeholder="Tell us about yourself..." /></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2"><label className={labelClass}>Address</label><textarea {...f("address")} rows={2} className={inputClass + " resize-none"} /></div>
                    <div><label className={labelClass}>City</label><input {...f("city")} className={inputClass} /></div>
                    <div><label className={labelClass}>State</label><input {...f("state")} className={inputClass} /></div>
                    <div><label className={labelClass}>Country</label><input {...f("country")} className={inputClass} /></div>
                    <div><label className={labelClass}>Pincode</label><input {...f("pincode")} className={inputClass} /></div>
                  </div>
                </>
              )}

              {activeTab === "company" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2"><label className={labelClass}>Company Name</label><input {...f("company_name")} className={inputClass} placeholder="Prerana One" /></div>
                  <div className="md:col-span-2"><label className={labelClass}>Company Logo URL</label><input {...f("company_logo")} className={inputClass} placeholder="https://..." /></div>
                  <div><label className={labelClass}>GST Number</label><input {...f("gst_number")} className={inputClass} placeholder="29ABCDE1234F1Z5" /></div>
                  <div><label className={labelClass}>Website</label><input {...f("website")} className={inputClass} placeholder="https://..." /></div>
                </div>
              )}

              {activeTab === "social" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className={labelClass}>Facebook</label><div className="relative"><Facebook size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("social_facebook")} className={inputClass + " pl-9"} placeholder="facebook.com/..." /></div></div>
                    <div><label className={labelClass}>Twitter / X</label><div className="relative"><Twitter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("social_twitter")} className={inputClass + " pl-9"} placeholder="x.com/..." /></div></div>
                    <div><label className={labelClass}>LinkedIn</label><div className="relative"><Linkedin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("social_linkedin")} className={inputClass + " pl-9"} placeholder="linkedin.com/..." /></div></div>
                    <div><label className={labelClass}>Instagram</label><div className="relative"><Instagram size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("social_instagram")} className={inputClass + " pl-9"} placeholder="instagram.com/..." /></div></div>
                  </div>
                  <div><label className={labelClass}>Signature (text-based)</label><div className="relative"><FileSignature size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input {...f("signature")} className={inputClass + " pl-9"} placeholder="Your signature text" /></div></div>
                </>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-4">
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-[#0a3d2e] text-white rounded-xl text-sm font-bold hover:bg-[#072e22] disabled:opacity-60"><Save size={16} /> Save Changes</button>
              <button onClick={handleReset} className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm hover:bg-gray-50"><RotateCcw size={16} /> Reset</button>
              <button onClick={() => setPreviewMode(true)} className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm hover:bg-gray-50"><Eye size={16} /> Preview Profile</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
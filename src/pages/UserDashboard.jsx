const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import {
  Building2, FileText, CreditCard, CalendarDays, Handshake, Lightbulb,
  ArrowRight, CheckCircle, Clock, IndianRupee, Factory, Globe, Package,
  FileCheck, Gauge, Briefcase, FileText as ResumeIcon, ArrowUpRight, Truck
} from "lucide-react";

const QUICK_LINKS = [
  { label: "Properties", path: "/properties", icon: Building2, color: "bg-blue-50 text-blue-600" },
  { label: "Franchise", path: "/franchises", icon: Handshake, color: "bg-violet-50 text-violet-600" },
  { label: "Solutions", path: "/solutions", icon: Briefcase, color: "bg-amber-50 text-amber-600" },
  { label: "Consultancy", path: "/consultation", icon: Lightbulb, color: "bg-green-50 text-green-600" },
  { label: "MSME", path: "/msme", icon: Factory, color: "bg-teal-50 text-teal-600" },
  { label: "Import/Export", path: "/import-export", icon: Globe, color: "bg-indigo-50 text-indigo-600" },
  { label: "Marketplace", path: "/marketplace", icon: Package, color: "bg-orange-50 text-orange-600" },
  { label: "Registrations", path: "/registrations", icon: FileCheck, color: "bg-purple-50 text-purple-600" },
  { label: "Assessments", path: "/assessments", icon: Gauge, color: "bg-rose-50 text-rose-600" },
  { label: "Resume Builder", path: "/resume-builder", icon: ResumeIcon, color: "bg-cyan-50 text-cyan-600" },
  { label: "Career", path: "/career", icon: Briefcase, color: "bg-emerald-50 text-emerald-600" },
  { label: "Quotations", path: "/welcome", icon: FileText, color: "bg-green-50 text-green-600" },
  { label: "CargoLink", path: "/cargo/share-home", icon: Truck, color: "bg-teal-50 text-teal-600" },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ quotations: [], payments: [], appointments: [], properties: [], franchiseApps: [], serviceReqs: [], resumes: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.entities.Quotation.list("-created_date", 50).catch(() => []),
      db.entities.Payment.list("-created_date", 50).catch(() => []),
      db.entities.Appointment.list("-date", 20).catch(() => []),
      db.entities.PropertyListingRequest.list("-created_date", 20).catch(() => []),
      db.entities.FranchiseApplication.list("-created_date", 20).catch(() => []),
      db.entities.ServiceRequest.list("-created_date", 50).catch(() => []),
      db.entities.Resume.list("-created_date", 20).catch(() => []),
    ]).then(([quotations, payments, appointments, propReqs, franchiseApps, serviceReqs, resumes]) => {
      setData({ quotations, payments, appointments, properties: propReqs, franchiseApps, serviceReqs, resumes });
      setLoading(false);
    });
  }, []);

  const userName = user?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const totalPaid = data.payments.filter(p => p.status === "Completed").reduce((s, p) => s + (p.amount || 0), 0);
  const pendingPayments = data.payments.filter(p => p.status === "Pending").length;
  const upcomingAppts = data.appointments.filter(a => a.status === "Scheduled");

  const stats = [
    { label: "Quotations", value: data.quotations.length, icon: FileText, color: "#0a3d2e", bg: "bg-green-50" },
    { label: "Total Paid", value: `₹${totalPaid.toLocaleString("en-IN")}`, icon: IndianRupee, color: "#16a34a", bg: "bg-green-50" },
    { label: "Pending Payments", value: pendingPayments, icon: Clock, color: "#c9a227", bg: "bg-amber-50" },
    { label: "Appointments", value: upcomingAppts.length, icon: CalendarDays, color: "#7c3aed", bg: "bg-violet-50" },
  ];

  // Group service requests by category for dynamic dashboard sections
  const msmeApps = data.serviceReqs.filter(s => s.category === "MSME");
  const importExportApps = data.serviceReqs.filter(s => s.category === "ImportExport");
  const regApps = data.serviceReqs.filter(s => s.category === "Registrations");
  const careerApps = data.serviceReqs.filter(s => s.category === "Career");
  const consultancyApps = data.serviceReqs.filter(s => s.category === "Consultancy" || s.category === "Solutions");

  const appSections = [
    { title: "MSME Applications", apps: msmeApps, path: "/msme" },
    { title: "Import & Export", apps: importExportApps, path: "/import-export" },
    { title: "Registrations", apps: regApps, path: "/registrations" },
    { title: "Career Services", apps: careerApps, path: "/career" },
    { title: "Consultancy Requests", apps: consultancyApps, path: "/consultation" },
  ].filter(s => s.apps.length > 0);

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <h1 className="font-heading text-2xl font-bold text-white">{greeting}, {userName} 👋</h1>
        <p className="text-sm text-white/60 mt-1">Welcome to Prerana One — here's an overview of your activities</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto space-y-6">
        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className={`w-8 h-8 ${s.bg} rounded-lg flex items-center justify-center mb-2`}><s.icon size={16} style={{ color: s.color }} /></div>
              <p className="text-lg font-bold text-gray-800">{loading ? "—" : s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div>
          <h2 className="font-heading font-semibold text-gray-800 mb-3">Quick Access</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {QUICK_LINKS.map((q, i) => (
              <Link key={i} to={q.path} className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-center group">
                <div className={`w-9 h-9 ${q.color} rounded-xl flex items-center justify-center mx-auto mb-1.5 group-hover:scale-110 transition-transform`}><q.icon size={16} /></div>
                <p className="text-[11px] font-medium text-gray-700 leading-tight">{q.label}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Dynamic service application sections */}
        {appSections.map(section => (
          <div key={section.title} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-gray-800">{section.title}</h2>
              <Link to={section.path} className="text-xs text-[#c9a227] hover:underline">View all →</Link>
            </div>
            <div className="divide-y divide-gray-50">
              {section.apps.slice(0, 3).map(a => (
                <div key={a.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{a.service_type}</p>
                    <p className="text-xs text-gray-400">{a.client_name} • {a.location || "—"}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ml-3 ${a.status === "Completed" ? "bg-green-100 text-green-700" : a.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Recent quotations */}
        {data.quotations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-gray-800">My Quotations</h2>
              <Link to="/welcome" className="text-xs text-[#c9a227] hover:underline">View all →</Link>
            </div>
            <div className="divide-y divide-gray-50">
              {data.quotations.slice(0, 4).map(q => (
                <div key={q.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{q.quotation_number}</p>
                    <p className="text-xs text-gray-400">{q.client_name} • {q.quotation_date}</p>
                  </div>
                  <div className="text-right ml-3 shrink-0">
                    <p className="text-sm font-semibold text-[#0a3d2e]">₹{(q.total || 0).toLocaleString("en-IN")}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${q.status === "Accepted" ? "bg-green-100 text-green-700" : q.status === "Sent" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resumes */}
        {data.resumes.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-gray-800">My Resumes</h2>
              <Link to="/resume-builder" className="text-xs text-[#c9a227] hover:underline">View all →</Link>
            </div>
            <div className="divide-y divide-gray-50">
              {data.resumes.slice(0, 3).map(r => (
                <Link key={r.id} to="/resume-builder" className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{r.full_name} — {r.job_title || "No title"}</p>
                    <p className="text-xs text-gray-400">{r.resume_type}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {r.ai_optimized && <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">AI</span>}
                    {r.resume_score > 0 && <span className="text-xs text-green-600 font-medium">{r.resume_score}/100</span>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming appointments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-3">Upcoming Appointments</h2>
            {upcomingAppts.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No upcoming appointments</p>
            ) : (
              <div className="space-y-2">
                {upcomingAppts.slice(0, 3).map(a => (
                  <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50">
                    <div className="w-9 h-9 bg-[#0a3d2e]/10 rounded-lg flex items-center justify-center shrink-0"><CalendarDays size={14} className="text-[#0a3d2e]" /></div>
                    <div className="min-w-0"><p className="text-sm font-medium text-gray-700 truncate">{a.title}</p><p className="text-xs text-gray-400">{a.date} {a.time && `• ${a.time}`}</p></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-3">My Applications</h2>
            {data.franchiseApps.length === 0 && data.serviceReqs.length === 0 && data.properties.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No applications yet</p>
            ) : (
              <div className="space-y-2">
                {data.franchiseApps.slice(0, 2).map(a => (
                  <div key={a.id} className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50">
                    <div className="min-w-0"><p className="text-sm font-medium text-gray-700 truncate">{a.franchise_name}</p><p className="text-xs text-gray-400">Franchise • {a.support_plan}</p></div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${a.status === "Completed" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{a.status}</span>
                  </div>
                ))}
                {data.properties.slice(0, 2).map(p => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50">
                    <div className="min-w-0"><p className="text-sm font-medium text-gray-700 truncate">{p.title || "Property Listing"}</p><p className="text-xs text-gray-400">Property • ₹{(p.expected_price || 0).toLocaleString("en-IN")}</p></div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.status === "Approved" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{p.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CargoLink Featured Card */}
        <Link to="/cargo/share-home" className="block bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-5 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#c9a227] rounded-xl flex items-center justify-center shrink-0">
              <Truck size={28} className="text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading font-bold text-white">Prerana CargoLink</h3>
              <p className="text-sm text-[#c9a227] font-semibold">Share Your Load. Save Your Cost.</p>
              <p className="text-xs text-white/50 mt-0.5">Publish available cargo space or find shared transport — like BlaBlaCar for goods.</p>
            </div>
            <ArrowRight size={20} className="text-white/40" />
          </div>
        </Link>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading font-semibold text-white">Explore More Services</h3>
            <p className="text-sm text-white/60 mt-0.5">Discover all that Prerana One offers</p>
          </div>
          <Link to="/welcome" className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">All Services <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  );
}
const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { BarChart3, TrendingUp, FileText, Building2, Users, IndianRupee } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

export default function Analytics() {
  const [data, setData] = useState({ quotations: [], properties: [], leads: [], payments: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.entities.Quotation.list("-created_date", 500).catch(() => []),
      db.entities.Property.list("-created_date", 100).catch(() => []),
      db.entities.CRMLead.list("-created_date", 200).catch(() => []),
      db.entities.Payment.list("-created_date", 200).catch(() => []),
    ]).then(([quotations, properties, leads, payments]) => {
      setData({ quotations, properties, leads, payments });
      setLoading(false);
    });
  }, []);

  // Quotations by type
  const byType = [
    { name: "Solution", value: data.quotations.filter(q => q.type === "Solution").length },
    { name: "AMC", value: data.quotations.filter(q => q.type === "AMC").length },
  ];

  // Leads by source
  const leadSources = ["Quotation", "Property", "Franchise", "Consultancy", "Referral", "Other"].map(s => ({
    name: s, value: data.leads.filter(l => l.source === s).length,
  })).filter(s => s.value > 0);

  // Revenue by month
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyRev = months.map((m, i) => ({
    month: m,
    revenue: data.payments.filter(p => p.status === "Completed" && p.date && new Date(p.date).getMonth() === i).reduce((s, p) => s + (p.amount || 0), 0),
  }));

  const totalRevenue = data.payments.filter(p => p.status === "Completed").reduce((s, p) => s + (p.amount || 0), 0);
  const convRate = data.leads.length > 0 ? Math.round(data.leads.filter(l => l.status === "Converted").length / data.leads.length * 100) : 0;

  const PIE_COLORS = ["#0a3d2e", "#c9a227", "#0891b2", "#7c3aed", "#dc2626", "#6b7280"];

  const cards = [
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, icon: IndianRupee, color: "#0a3d2e" },
    { label: "Quotations", value: data.quotations.length, icon: FileText, color: "#c9a227" },
    { label: "Properties", value: data.properties.length, icon: Building2, color: "#0891b2" },
    { label: "Lead Conversion", value: `${convRate}%`, icon: TrendingUp, color: "#7c3aed" },
  ];

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">📊 Analytics</h1>
        <p className="text-sm text-white/60 mt-0.5">Business insights & performance metrics</p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <s.icon size={20} style={{ color: s.color }} className="mb-2" />
              <p className="text-2xl font-bold text-gray-800">{loading ? "—" : s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly revenue */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Monthly Revenue</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyRev}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#999" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#999" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(v) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="revenue" fill="#0a3d2e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Lead sources */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Leads by Source</h2>
            {leadSources.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No leads data</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={leadSources} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                    {leadSources.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Quotation types */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-heading font-semibold text-gray-800 mb-4">Quotations by Type</h2>
          <div className="flex items-center gap-8 flex-wrap">
            <ResponsiveContainer width={250} height={200}>
              <PieChart>
                <Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  <Cell fill="#0a3d2e" />
                  <Cell fill="#c9a227" />
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {byType.map((t, i) => (
                <div key={t.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-sm text-gray-600">{t.name}: <strong>{t.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
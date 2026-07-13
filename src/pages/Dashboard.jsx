const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import AnimatedCounter from "@/components/AnimatedCounter";
import {
  TrendingUp, FileText, Building2, Handshake, Users, CreditCard,
  CalendarDays, ArrowUpRight, CheckCircle, Clock, IndianRupee, Activity,
  Factory, Globe, Package, FileCheck, UserCheck, Briefcase, Truck,
  FolderKanban, Zap, Bell, AlertCircle, ChevronRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar,
} from "recharts";
import { Progress } from "@/components/ui/progress";

const PIE_COLORS = ["#0a3d2e", "#c9a227", "#0891b2", "#7c3aed", "#dc2626", "#ea580c"];

export default function Dashboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.entities.Quotation.list("-created_date", 200).catch(() => []),
      db.entities.Property.list("-created_date", 100).catch(() => []),
      db.entities.Franchise.list("company_name", 50).catch(() => []),
      db.entities.CRMLead.list("-created_date", 100).catch(() => []),
      db.entities.Appointment.list("-date", 50).catch(() => []),
      db.entities.Payment.list("-created_date", 200).catch(() => []),
      db.entities.ServiceRequest.list("-created_date", 200).catch(() => []),
      db.entities.FranchiseApplication.list("-created_date", 100).catch(() => []),
      db.entities.PropertyListingRequest.list("-created_date", 100).catch(() => []),
      db.entities.Resume.list("-created_date", 50).catch(() => []),
      db.entities.RawMaterial.list("-created_date", 50).catch(() => []),
      db.entities.User.list("-created_date", 200).catch(() => []),
      db.entities.Project.list("-created_date", 100).catch(() => []),
      db.entities.Employee.list("-created_date", 100).catch(() => []),
      db.entities.SharedLoad.filter({ status: "Active" }, "-created_date", 100).catch(() => []),
      db.entities.LoadBooking.list("-created_date", 100).catch(() => []),
      db.entities.CargoBooking.list("-created_date", 100).catch(() => []),
    ]).then(([quotations, properties, franchises, leads, appointments, payments, serviceReqs, franchiseApps, propReqs, resumes, rawMaterials, users, projects, employees, sharedLoads, loadBookings, cargoBookings]) => {
      setData({ quotations, properties, franchises, leads, appointments, payments, serviceReqs, franchiseApps, propReqs, resumes, rawMaterials, users, projects, employees, sharedLoads, loadBookings, cargoBookings });
      setLoading(false);
    });
  }, []);

  const d = data;
  const totalRevenue = (d.payments || []).filter(p => p.status === "Completed").reduce((s, p) => s + (p.amount || 0), 0);
  const pendingPayments = (d.payments || []).filter(p => p.status === "Pending").length;
  const activeProperties = (d.properties || []).filter(p => p.status === "Active").length;
  const pendingProps = (d.propReqs || []).filter(p => p.status === "Pending").length;
  const msmeApps = (d.serviceReqs || []).filter(s => s.category === "MSME").length;
  const ieApps = (d.serviceReqs || []).filter(s => s.category === "ImportExport").length;
  const regApps = (d.serviceReqs || []).filter(s => s.category === "Registrations").length;
  const careerApps = (d.serviceReqs || []).filter(s => s.category === "Career").length;
  const newLeads = (d.leads || []).filter(l => l.status === "New").length;
  const totalUsers = (d.users || []).length;
  const activeProjects = (d.projects || []).filter(p => p.status === "In Progress").length;
  const completedProjects = (d.projects || []).filter(p => p.status === "Completed").length;
  const totalEmployees = (d.employees || []).length;
  const activeEmployees = (d.employees || []).filter(e => e.status === "Active").length;
  const cargoLoads = (d.sharedLoads || []).length;
  const cargoBookingsCount = (d.cargoBookings || []).length + (d.loadBookings || []).length;

  const now = new Date();
  const todayRev = (d.payments || []).filter(p => p.status === "Completed" && p.date && new Date(p.date).toDateString() === now.toDateString()).reduce((s, p) => s + (p.amount || 0), 0);
  const monthRev = (d.payments || []).filter(p => p.status === "Completed" && p.date && new Date(p.date).getMonth() === now.getMonth()).reduce((s, p) => s + (p.amount || 0), 0);
  const yearRev = (d.payments || []).filter(p => p.status === "Completed" && p.date && new Date(p.date).getFullYear() === now.getFullYear()).reduce((s, p) => s + (p.amount || 0), 0);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = months.map((m, i) => ({
    month: m,
    revenue: (d.payments || []).filter(p => p.status === "Completed" && p.date && new Date(p.date).getMonth() === i).reduce((s, p) => s + (p.amount || 0), 0),
  }));

  const appStatuses = ["New", "In Progress", "Completed", "On Hold", "Submitted", "Approved"];
  const pieData = appStatuses.map(s => ({
    name: s,
    value: [...(d.serviceReqs || []), ...(d.franchiseApps || [])].filter(a => a.status === s).length
  })).filter(p => p.value > 0);

  const serviceCounts = (d.serviceReqs || []).reduce((acc, s) => {
    acc[s.service_type] = (acc[s.service_type] || 0) + 1;
    return acc;
  }, {});
  const topServices = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Project completion gauge
  const avgCompletion = (d.projects || []).length > 0
    ? Math.round((d.projects || []).reduce((s, p) => s + (p.completion_percentage || 0), 0) / (d.projects || []).length)
    : 0;
  const completionGauge = [{ name: "completion", value: avgCompletion, fill: "#0a3d2e" }];

  const topStats = [
    { label: "Total Revenue", value: totalRevenue, prefix: "₹", icon: IndianRupee, color: "#0a3d2e", bg: "bg-green-50" },
    { label: "Total Users", value: totalUsers, icon: Users, color: "#1a2f6e", bg: "bg-indigo-50" },
    { label: "Quotations", value: (d.quotations || []).length, icon: FileText, color: "#c9a227", bg: "bg-amber-50" },
    { label: "Properties", value: activeProperties, icon: Building2, color: "#0891b2", bg: "bg-cyan-50" },
    { label: "Franchise Apps", value: (d.franchiseApps || []).length, icon: Handshake, color: "#7c3aed", bg: "bg-violet-50" },
    { label: "Service Reqs", value: (d.serviceReqs || []).length, icon: Briefcase, color: "#dc2626", bg: "bg-red-50" },
  ];

  const enterpriseStats = [
    { label: "Active Projects", value: activeProjects, total: (d.projects || []).length, icon: FolderKanban, color: "text-blue-600", bg: "bg-blue-50", path: "/projects" },
    { label: "Employees", value: activeEmployees, total: totalEmployees, icon: Users, color: "text-teal-600", bg: "bg-teal-50", path: "/admin/employees" },
    { label: "Cargo Loads", value: cargoLoads, total: cargoLoads, icon: Truck, color: "text-orange-600", bg: "bg-orange-50", path: "/cargo/browse-loads" },
    { label: "Cargo Bookings", value: cargoBookingsCount, total: cargoBookingsCount, icon: Package, color: "text-indigo-600", bg: "bg-indigo-50", path: "/cargo/load-customer" },
  ];

  const revenueStats = [
    { label: "Revenue Today", value: todayRev, prefix: "₹", icon: IndianRupee },
    { label: "This Month", value: monthRev, prefix: "₹", icon: TrendingUp },
    { label: "This Year", value: yearRev, prefix: "₹", icon: Activity },
    { label: "Pending Payments", value: pendingPayments, icon: Clock },
  ];

  const appStats = [
    { label: "MSME", value: msmeApps, icon: Factory, color: "text-teal-600", bg: "bg-teal-50", path: "/admin/applications" },
    { label: "Import/Export", value: ieApps, icon: Globe, color: "text-indigo-600", bg: "bg-indigo-50", path: "/admin/applications" },
    { label: "Registrations", value: regApps, icon: FileCheck, color: "text-purple-600", bg: "bg-purple-50", path: "/admin/applications" },
    { label: "Career", value: careerApps, icon: Briefcase, color: "text-emerald-600", bg: "bg-emerald-50", path: "/admin/applications" },
    { label: "Resumes", value: (d.resumes || []).length, icon: FileText, color: "text-cyan-600", bg: "bg-cyan-50", path: "/admin/applications" },
    { label: "Materials", value: (d.rawMaterials || []).length, icon: Package, color: "text-orange-600", bg: "bg-orange-50", path: "/marketplace" },
    { label: "Prop. Pending", value: pendingProps, icon: Building2, color: "text-blue-600", bg: "bg-blue-50", path: "/admin/applications" },
    { label: "New Leads", value: newLeads, icon: UserCheck, color: "text-red-600", bg: "bg-red-50", path: "/crm" },
  ];

  const statusColor = {
    Draft: "bg-gray-100 text-gray-600", Sent: "bg-blue-100 text-blue-700",
    Accepted: "bg-green-100 text-green-700", Rejected: "bg-red-100 text-red-700",
  };

  // Service modules for quick access grid
  const serviceModules = [
    { label: "Property Hub", path: "/properties", icon: Building2, color: "bg-blue-50 text-blue-600" },
    { label: "Franchise", path: "/franchises", icon: Handshake, color: "bg-violet-50 text-violet-600" },
    { label: "CargoLink", path: "/cargo/share-home", icon: Truck, color: "bg-teal-50 text-teal-600" },
    { label: "Consultancy", path: "/consultation", icon: Briefcase, color: "bg-amber-50 text-amber-600" },
    { label: "MSME", path: "/msme", icon: Factory, color: "bg-emerald-50 text-emerald-600" },
    { label: "Import/Export", path: "/import-export", icon: Globe, color: "bg-indigo-50 text-indigo-600" },
    { label: "Registrations", path: "/registrations", icon: FileCheck, color: "bg-purple-50 text-purple-600" },
    { label: "Marketplace", path: "/marketplace", icon: Package, color: "bg-orange-50 text-orange-600" },
    { label: "Projects", path: "/projects", icon: FolderKanban, color: "bg-cyan-50 text-cyan-600" },
    { label: "Resume Builder", path: "/resume-builder", icon: FileText, color: "bg-rose-50 text-rose-600" },
    { label: "Employees", path: "/admin/employees", icon: Users, color: "bg-teal-50 text-teal-600" },
    { label: "Quotations", path: "/quotations", icon: FileText, color: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">Enterprise Dashboard</h1>
            <p className="text-sm text-white/60 mt-1">Complete business management overview</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-white/80 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /> System Healthy
            </span>
            <Link to="/admin/employees" className="bg-[#c9a227] hover:bg-[#b8931f] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors">
              <Users size={12} /> Manage Team
            </Link>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 space-y-6">
        {/* Top stats with animated counters */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {topStats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon size={18} style={{ color: s.color }} />
              </div>
              <p className="text-xl font-bold text-gray-800">
                {loading ? "—" : <AnimatedCounter value={s.value} prefix={s.prefix || ""} />}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Enterprise stats with progress */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {enterpriseStats.map((s, i) => (
            <Link key={i} to={s.path} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <ArrowUpRight size={14} className="text-gray-300" />
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {loading ? "—" : <AnimatedCounter value={s.value} />}
                {s.total > 0 && s.value !== s.total && <span className="text-sm text-gray-400 font-normal">/{s.total}</span>}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              {s.total > 0 && (
                <Progress value={(s.value / s.total) * 100} className="h-1 mt-2" />
              )}
            </Link>
          ))}
        </div>

        {/* Revenue breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {revenueStats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0a3d2e]/5 rounded-xl flex items-center justify-center">
                <s.icon size={18} className="text-[#0a3d2e]" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-800">
                  {loading ? "—" : <AnimatedCounter value={s.value} prefix={s.prefix || ""} />}
                </p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Application stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {appStats.map((s, i) => (
            <Link key={i} to={s.path} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-center group">
              <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                <s.icon size={16} className={s.color} />
              </div>
              <p className="text-lg font-bold text-gray-800">
                {loading ? "—" : <AnimatedCounter value={s.value} />}
              </p>
              <p className="text-[10px] text-gray-500 leading-tight">{s.label}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-heading font-semibold text-gray-800">Revenue Overview</h2>
                <p className="text-xs text-gray-400">Monthly collected payments</p>
              </div>
              <TrendingUp size={18} className="text-[#c9a227]" />
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0a3d2e" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#0a3d2e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#999" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#999" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(v) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} contentStyle={{ borderRadius: 12, border: "1px solid #eee", fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#0a3d2e" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Project completion gauge */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Project Completion</h2>
            <div className="relative flex items-center justify-center" style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={completionGauge} startAngle={90} endAngle={-270}>
                  <RadialBar background dataKey="value" cornerRadius={10} fill="#0a3d2e" />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold text-gray-800">
                  {loading ? "—" : <AnimatedCounter value={avgCompletion} suffix="%" />}
                </p>
                <p className="text-xs text-gray-400">Avg Completion</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="text-center p-2 bg-blue-50 rounded-lg">
                <p className="text-lg font-bold text-blue-600">{activeProjects}</p>
                <p className="text-[10px] text-gray-500">In Progress</p>
              </div>
              <div className="text-center p-2 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-600">{completedProjects}</p>
                <p className="text-[10px] text-gray-500">Completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top services + application status pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Top Services</h2>
            {topServices.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topServices.map(([name, count]) => ({ name: name.length > 15 ? name.slice(0, 15) + "…" : name, count }))} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#999" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#666" }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee", fontSize: 12 }} />
                  <Bar dataKey="count" fill="#c9a227" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Application Status</h2>
            {pieData.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">No applications</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={(e) => `${e.name}: ${e.value}`} labelLine={false} style={{ fontSize: 10 }}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Service module grid */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-gray-800">Service Modules</h2>
            <Link to="/welcome" className="text-xs text-[#c9a227] hover:underline">All services →</Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {serviceModules.map((mod, i) => (
              <Link key={i} to={mod.path} className="bg-gray-50 rounded-xl p-3 text-center hover:bg-white hover:shadow-md transition-all group">
                <div className={`w-10 h-10 ${mod.color} rounded-xl flex items-center justify-center mx-auto mb-1.5 group-hover:scale-110 transition-transform`}>
                  <mod.icon size={18} />
                </div>
                <p className="text-[11px] font-medium text-gray-700 leading-tight">{mod.label}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent applications + quotations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-gray-800">Latest Applications</h2>
              <Link to="/admin/applications" className="text-xs text-[#c9a227] hover:underline">View all →</Link>
            </div>
            {loading ? (
              <div className="p-6 text-center text-gray-400 text-sm">Loading...</div>
            ) : (d.serviceReqs || []).length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No applications</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {(d.serviceReqs || []).slice(0, 5).map(a => (
                  <div key={a.id} className="flex items-center justify-between px-6 py-3 hover:bg-gray-50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{a.service_type}</p>
                      <p className="text-xs text-gray-400">{a.client_name} • {a.category}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ml-3 ${a.status === "Completed" ? "bg-green-100 text-green-700" : a.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-gray-800">Recent Quotations</h2>
              <Link to="/quotations" className="text-xs text-[#c9a227] hover:underline">View all →</Link>
            </div>
            {loading ? (
              <div className="p-6 text-center text-gray-400 text-sm">Loading...</div>
            ) : (d.quotations || []).length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No quotations yet</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {(d.quotations || []).slice(0, 5).map(q => (
                  <Link key={q.id} to={`/quotations/${q.id}`} className="flex items-center justify-between px-6 py-3 hover:bg-gray-50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{q.client_name}</p>
                      <p className="text-xs text-gray-400">{q.quotation_number} • {q.quotation_date}</p>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <p className="text-sm font-semibold text-[#0a3d2e]">₹{(q.total || 0).toLocaleString("en-IN")}</p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColor[q.status] || "bg-gray-100 text-gray-600"}`}>{q.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-semibold text-white text-lg">Quick Actions</h3>
            <p className="text-sm text-white/60 mt-1">Manage your entire ecosystem</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/admin/employees" className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium border border-white/10 transition-colors flex items-center gap-2">
              <Users size={15} /> Employees
            </Link>
            <Link to="/projects" className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium border border-white/10 transition-colors flex items-center gap-2">
              <FolderKanban size={15} /> Projects
            </Link>
            <Link to="/admin/applications" className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium border border-white/10 transition-colors flex items-center gap-2">
              <Briefcase size={15} /> Applications
            </Link>
            <Link to="/quotations/new" className="px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-[#0a3d2e] rounded-xl text-sm font-bold transition-colors flex items-center gap-2">
              <FileText size={15} /> New Quotation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
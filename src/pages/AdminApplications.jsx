const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import {
  Search, ClipboardList, CheckCircle, XCircle, Clock, User,
  Phone, Mail, Building2, Handshake, FileText, Factory, Globe,
  FileCheck, Briefcase, Package, ChevronRight, X
} from "lucide-react";

const TABS = [
  { key: "all", label: "All", icon: ClipboardList },
  { key: "MSME", label: "MSME", icon: Factory },
  { key: "ImportExport", label: "Import/Export", icon: Globe },
  { key: "Registrations", label: "Registrations", icon: FileCheck },
  { key: "Career", label: "Career", icon: Briefcase },
  { key: "Consultancy", label: "Consultancy", icon: FileText },
  { key: "franchise", label: "Franchise", icon: Handshake },
  { key: "property", label: "Property", icon: Building2 },
];

const STATUS_COLORS = {
  "New": "bg-blue-100 text-blue-700", "In Progress": "bg-amber-100 text-amber-700",
  "Completed": "bg-green-100 text-green-700", "On Hold": "bg-gray-100 text-gray-600",
  "Submitted": "bg-cyan-100 text-cyan-700", "Approved": "bg-green-100 text-green-700",
  "Pending": "bg-amber-100 text-amber-700", "Rejected": "bg-red-100 text-red-700",
  "Document Review": "bg-violet-100 text-violet-700",
};

export default function AdminApplications() {
  const [apps, setApps] = useState({ serviceReqs: [], franchiseApps: [], propReqs: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      db.entities.ServiceRequest.list("-created_date", 200).catch(() => []),
      db.entities.FranchiseApplication.list("-created_date", 100).catch(() => []),
      db.entities.PropertyListingRequest.list("-created_date", 100).catch(() => []),
    ]).then(([serviceReqs, franchiseApps, propReqs]) => {
      setApps({ serviceReqs, franchiseApps, propReqs });
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  // Normalize all into unified list
  const unified = [
    ...apps.serviceReqs.map(s => ({ ...s, _type: s.category, _label: s.service_type, _entity: "ServiceRequest" })),
    ...apps.franchiseApps.map(f => ({ ...f, _type: "franchise", _label: f.franchise_name, _entity: "FranchiseApplication" })),
    ...apps.propReqs.map(p => ({ ...p, _type: "property", _label: p.title || "Property Listing", _entity: "PropertyListingRequest" })),
  ];

  const filtered = unified.filter(a => {
    const matchTab = tab === "all" || a._type === tab;
    const matchSearch = !search || (a.client_name || a.applicant_name || a.owner_name || "").toLowerCase().includes(search.toLowerCase()) || (a._label || "").toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const updateStatus = async (item, newStatus) => {
    const name = item.client_name || item.applicant_name || item.owner_name;
    if (item._entity === "ServiceRequest") {
      await db.entities.ServiceRequest.update(item.id, { status: newStatus, assigned_to: item.assigned_to || "Admin" });
    } else if (item._entity === "FranchiseApplication") {
      await db.entities.FranchiseApplication.update(item.id, { status: newStatus, assigned_executive: item.assigned_executive || "Admin" });
    } else {
      await db.entities.PropertyListingRequest.update(item.id, { status: newStatus });
    }
    setSelected(null);
    load();
  };

  const getName = (a) => a.client_name || a.applicant_name || a.owner_name || "—";
  const getPhone = (a) => a.client_phone || a.applicant_phone || a.owner_phone || "—";
  const getEmail = (a) => a.client_email || a.applicant_email || a.owner_email || "—";

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">📋 Applications Management</h1>
        <p className="text-sm text-white/60 mt-0.5">Manage all customer applications in one place</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-7xl mx-auto">
        {/* Search */}
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or service..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap mb-4">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${tab === t.key ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>
              <t.icon size={13} /> {t.label}
              {tab === t.key && <span className="ml-1 px-1.5 py-0.5 bg-white/20 rounded-full text-[10px]">{filtered.length}</span>}
            </button>
          ))}
        </div>

        {/* Applications table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading applications...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <ClipboardList size={40} className="mx-auto mb-3 text-gray-200" />
              <p>No applications found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left">Applicant</th>
                    <th className="px-4 py-3 text-left">Service</th>
                    <th className="px-4 py-3 text-left">Type</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Executive</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(a => (
                    <tr key={a._entity + a.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-700">{getName(a)}</p>
                        <p className="text-xs text-gray-400">{getPhone(a)}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{a._label}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{a._type}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{a.created_date ? new Date(a.created_date).toLocaleDateString("en-IN") : "—"}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{a.assigned_to || a.assigned_executive || "—"}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status] || "bg-gray-100 text-gray-600"}`}>{a.status}</span></td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setSelected(a)} className="p-1.5 rounded-lg hover:bg-blue-50 text-[#0a3d2e]" title="Manage"><ChevronRight size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail / Manage modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">Manage Application</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400"><X size={20} /></button>
            </div>

            <div className="space-y-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm"><User size={14} className="text-gray-400" /><span className="font-medium text-gray-700">{getName(selected)}</span></div>
                <div className="flex items-center gap-2 text-sm text-gray-600"><Phone size={14} className="text-gray-400" /> {getPhone(selected)}</div>
                {getEmail(selected) !== "—" && <div className="flex items-center gap-2 text-sm text-gray-600"><Mail size={14} className="text-gray-400" /> {getEmail(selected)}</div>}
                <div className="flex items-center gap-2 text-sm text-gray-600"><FileText size={14} className="text-gray-400" /> {selected._label}</div>
                <div className="flex items-center gap-2 text-sm"><span className="text-gray-400">Status:</span><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[selected.status] || "bg-gray-100 text-gray-600"}`}>{selected.status}</span></div>
                {selected.assigned_to && <div className="text-sm text-gray-600">Executive: <strong>{selected.assigned_to}</strong></div>}
                {selected.budget && <div className="text-sm text-gray-600">Budget: {selected.budget}</div>}
                {selected.location && <div className="text-sm text-gray-600">Location: {selected.location}</div>}
                {selected.description && <div className="text-sm text-gray-600 mt-2 pt-2 border-t border-gray-200">{selected.description}</div>}
              </div>

              {selected.admin_notes !== undefined && (
                <input defaultValue={selected.admin_notes || ""} placeholder="Admin notes..." id="admin_notes"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              )}
            </div>

            {/* Status actions */}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => updateStatus(selected, "In Progress")} className="flex items-center justify-center gap-1.5 py-2.5 bg-amber-50 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-100"><Clock size={15} /> In Progress</button>
              <button onClick={() => updateStatus(selected, "Completed")} className="flex items-center justify-center gap-1.5 py-2.5 bg-green-50 text-green-700 rounded-xl text-sm font-medium hover:bg-green-100"><CheckCircle size={15} /> Complete</button>
              <button onClick={() => updateStatus(selected, "Approved")} className="flex items-center justify-center gap-1.5 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100"><CheckCircle size={15} /> Approve</button>
              <button onClick={() => updateStatus(selected, "Rejected")} className="flex items-center justify-center gap-1.5 py-2.5 bg-red-50 text-red-700 rounded-xl text-sm font-medium hover:bg-red-100"><XCircle size={15} /> Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
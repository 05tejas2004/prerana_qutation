const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { PlusCircle, Search, FileText, Trash2, Eye, Edit } from "lucide-react";

export default function QuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const load = () => {
    setLoading(true);
    db.entities.Quotation.list("-created_date", 200).then(data => {
      setQuotations(data);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quotation?")) return;
    await db.entities.Quotation.delete(id);
    load();
  };

  const filtered = quotations.filter(q => {
    const matchSearch = !search || q.client_name?.toLowerCase().includes(search.toLowerCase()) || q.quotation_number?.toLowerCase().includes(search.toLowerCase()) || q.client_company?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || q.type === filterType;
    const matchStatus = filterStatus === "All" || q.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const statusColor = {
    Draft: "bg-gray-100 text-gray-700",
    Sent: "bg-blue-100 text-blue-700",
    Accepted: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">📄 Quotations</h1>
          <p className="text-sm text-white/60 mt-0.5">Manage all your quotations & AMC contracts</p>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10 transition-colors">Dashboard</Link>
          <Link to="/quotations/new" className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
            <PlusCircle size={16} /> New Quotation
          </Link>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by client name, company or quotation number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20"
            />
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 bg-white">
            <option value="All">All Types</option>
            <option value="Solution">Solution</option>
            <option value="AMC">AMC</option>
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 bg-white">
            <option value="All">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Quotations ({filtered.length})</h2>
          </div>
          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <FileText size={40} className="mx-auto mb-3 text-gray-200" />
              <p>No quotations found.</p>
              <Link to="/quotations/new" className="mt-2 inline-block text-[#0a3d2e] text-sm hover:underline">Create your first quotation →</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 text-left">Quotation #</th>
                    <th className="px-6 py-3 text-left">Client</th>
                    <th className="px-6 py-3 text-left">Company</th>
                    <th className="px-6 py-3 text-left">Type</th>
                    <th className="px-6 py-3 text-left">Date</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(q => (
                    <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-medium text-[#0a3d2e]">{q.quotation_number || "—"}</td>
                      <td className="px-6 py-3 font-medium">{q.client_name}</td>
                      <td className="px-6 py-3 text-gray-500">{q.client_company || "—"}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${q.type === "AMC" ? "bg-amber-100 text-amber-700" : "bg-indigo-100 text-indigo-700"}`}>{q.type}</span>
                      </td>
                      <td className="px-6 py-3 text-gray-500">{q.quotation_date}</td>
                      <td className="px-6 py-3 text-right font-semibold">₹{(q.total || 0).toLocaleString("en-IN")}</td>
                      <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[q.status]}`}>{q.status}</span></td>
                      <td className="px-6 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Link to={`/quotations/${q.id}`} className="p-1.5 rounded hover:bg-blue-50 text-[#0a3d2e]" title="View"><Eye size={15} /></Link>
                          <Link to={`/quotations/${q.id}/edit`} className="p-1.5 rounded hover:bg-amber-50 text-[#c9a227]" title="Edit"><Edit size={15} /></Link>
                          <button onClick={() => handleDelete(q.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400" title="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
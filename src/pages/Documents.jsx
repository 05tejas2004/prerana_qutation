const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { FolderOpen, FileText, FileCheck, Download, Upload, Trash2 } from "lucide-react";

export default function Documents() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Quotation.list("-created_date", 100).then(data => {
      setQuotations(data);
      setLoading(false);
    });
  }, []);

  const categories = [
    { name: "Quotation PDFs", icon: FileText, count: quotations.length, color: "bg-blue-50 text-blue-600" },
    { name: "Invoices", icon: FileCheck, count: quotations.filter(q => q.status === "Accepted").length, color: "bg-green-50 text-green-600" },
    { name: "Customer Documents", icon: FolderOpen, count: 0, color: "bg-amber-50 text-amber-600" },
    { name: "Property Documents", icon: FolderOpen, count: 0, color: "bg-cyan-50 text-cyan-600" },
    { name: "Franchise Agreements", icon: FileCheck, count: 0, color: "bg-violet-50 text-violet-600" },
    { name: "GST Certificates", icon: FileText, count: 0, color: "bg-red-50 text-red-600" },
    { name: "Trade Licenses", icon: FileCheck, count: 0, color: "bg-orange-50 text-orange-600" },
    { name: "KYC Documents", icon: FolderOpen, count: 0, color: "bg-gray-50 text-gray-600" },
  ];

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">📑 Documents</h1>
          <p className="text-sm text-white/60 mt-0.5">Manage all your business documents</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
          <Upload size={16} /> Upload
        </button>
      </div>

      <div className="px-6 py-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
              <div className={`w-12 h-12 ${cat.color} rounded-xl flex items-center justify-center mb-3`}>
                <cat.icon size={22} />
              </div>
              <h3 className="font-semibold text-gray-800 text-sm">{cat.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{cat.count} file{cat.count !== 1 ? "s" : ""}</p>
            </div>
          ))}
        </div>

        {/* Recent quotation PDFs */}
        <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="font-heading font-semibold text-gray-800">Recent Quotation Documents</h2>
          </div>
          {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
           quotations.length === 0 ? <div className="p-8 text-center text-gray-400">No documents yet</div> : (
            <div className="divide-y divide-gray-50">
              {quotations.slice(0, 8).map(q => (
                <div key={q.id} className="flex items-center justify-between px-6 py-3 hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-blue-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{q.quotation_number} — {q.client_name}</p>
                      <p className="text-xs text-gray-400">{q.quotation_date} • ₹{(q.total || 0).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                  <a href={`/quotations/${q.id}`} className="p-2 rounded-lg hover:bg-blue-50 text-[#0a3d2e]" title="View & Print">
                    <Download size={16} />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
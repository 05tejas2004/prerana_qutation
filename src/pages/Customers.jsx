const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { UserCheck, Phone, Mail, Building2, Search } from "lucide-react";

export default function Customers() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    db.entities.Quotation.list("-created_date", 500).then(data => {
      setQuotations(data);
      setLoading(false);
    });
  }, []);

  // Deduplicate by client_name + email
  const customerMap = {};
  quotations.forEach(q => {
    const key = q.client_email || q.client_name;
    if (!customerMap[key]) {
      customerMap[key] = { name: q.client_name, email: q.client_email, phone: q.client_phone, company: q.client_company, address: q.client_address, quoteCount: 0, totalValue: 0 };
    }
    customerMap[key].quoteCount++;
    customerMap[key].totalValue += q.total || 0;
  });

  const customers = Object.values(customerMap).filter(c =>
    !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()) || c.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">👥 Customers</h1>
        <p className="text-sm text-white/60 mt-0.5">All clients from your quotations</p>
      </div>

      <div className="px-6 py-6">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
        </div>

        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
         customers.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <UserCheck size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="text-gray-400">No customers yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map((c, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0a3d2e] to-[#0d4f3c] flex items-center justify-center text-white font-bold shrink-0">
                    {c.name?.charAt(0) || "C"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-800 truncate">{c.name}</h3>
                    {c.company && <p className="text-xs text-gray-400 flex items-center gap-1"><Building2 size={11} /> {c.company}</p>}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-gray-500">
                  {c.phone && <p className="flex items-center gap-1.5"><Phone size={12} /> {c.phone}</p>}
                  {c.email && <p className="flex items-center gap-1.5"><Mail size={12} /> {c.email}</p>}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                  <div>
                    <p className="text-xs text-gray-400">Quotes</p>
                    <p className="text-sm font-bold text-[#0a3d2e]">{c.quoteCount}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Total Value</p>
                    <p className="text-sm font-bold text-[#c9a227]">₹{c.totalValue.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
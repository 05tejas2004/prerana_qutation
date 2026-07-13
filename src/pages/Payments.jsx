const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Plus, Trash2, CreditCard, IndianRupee, X, Download, Search } from "lucide-react";

const METHODS = ["UPI", "Card", "Net Banking", "Cash", "Cheque"];
const statusColor = {
  Pending: "bg-amber-100 text-amber-700",
  Completed: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-gray-100 text-gray-600",
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newPay, setNewPay] = useState({ client_name: "", amount: 0, payment_method: "UPI", date: new Date().toISOString().split("T")[0], notes: "", invoice_number: "" });

  const load = () => {
    setLoading(true);
    db.entities.Payment.list("-created_date", 200).then(data => { setPayments(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newPay.client_name || !newPay.amount) return;
    const num = `PAY-${Date.now().toString().slice(-8)}`;
    await db.entities.Payment.create({ ...newPay, amount: parseFloat(newPay.amount), payment_number: num, status: "Completed" });
    setNewPay({ client_name: "", amount: 0, payment_method: "UPI", date: new Date().toISOString().split("T")[0], notes: "", invoice_number: "" });
    setShowAdd(false);
    load();
  };

  const handleDelete = async (id) => {
    await db.entities.Payment.delete(id);
    load();
  };

  const filtered = payments.filter(p => {
    const matchFilter = filter === "All" || p.status === filter;
    const matchSearch = !search || p.client_name?.toLowerCase().includes(search.toLowerCase()) || p.payment_number?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalCollected = payments.filter(p => p.status === "Completed").reduce((s, p) => s + (p.amount || 0), 0);
  const pending = payments.filter(p => p.status === "Pending").reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">💳 Payments</h1>
          <p className="text-sm text-white/60 mt-0.5">Track payments & generate invoices</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
          <Plus size={16} /> Record Payment
        </button>
      </div>

      <div className="px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-2xl font-bold text-green-600">₹{totalCollected.toLocaleString("en-IN")}</p>
            <p className="text-sm text-gray-500 mt-1">Total Collected</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-2xl font-bold text-amber-600">₹{pending.toLocaleString("en-IN")}</p>
            <p className="text-sm text-gray-500 mt-1">Pending</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-2xl font-bold text-[#0a3d2e]">{payments.length}</p>
            <p className="text-sm text-gray-500 mt-1">Total Transactions</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by client or payment number..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
          </div>
          <div className="flex gap-2">
            {["All", "Pending", "Completed", "Failed"].map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${filter === s ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200"}`}>{s}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
           filtered.length === 0 ? <div className="p-8 text-center text-gray-400"><CreditCard size={32} className="mx-auto mb-2 text-gray-200" />No payments found</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 text-left">Payment #</th>
                    <th className="px-4 py-3 text-left">Client</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-[#0a3d2e]">{p.payment_number || "—"}</td>
                      <td className="px-4 py-3">{p.client_name}</td>
                      <td className="px-4 py-3 text-gray-500">{p.date}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">{p.payment_method}</span></td>
                      <td className="px-4 py-3 text-right font-semibold">₹{(p.amount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[p.status]}`}>{p.status}</span></td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex gap-1 justify-center">
                          <button className="p-1.5 rounded hover:bg-blue-50 text-[#0a3d2e]" title="Download invoice"><Download size={14} /></button>
                          <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400"><Trash2 size={14} /></button>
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

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">Record Payment</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-400"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Client name *" value={newPay.client_name} onChange={e => setNewPay({...newPay, client_name: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <input type="number" placeholder="Amount (₹) *" value={newPay.amount} onChange={e => setNewPay({...newPay, amount: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <select value={newPay.payment_method} onChange={e => setNewPay({...newPay, payment_method: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none">
                  {METHODS.map(m => <option key={m}>{m}</option>)}
                </select>
                <input type="date" value={newPay.date} onChange={e => setNewPay({...newPay, date: e.target.value})} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              </div>
              <input placeholder="Invoice number (optional)" value={newPay.invoice_number} onChange={e => setNewPay({...newPay, invoice_number: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none" />
              <textarea placeholder="Notes" value={newPay.notes} onChange={e => setNewPay({...newPay, notes: e.target.value})} rows={2} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none resize-none" />
            </div>
            <button onClick={handleAdd} className="mt-4 w-full py-2.5 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Save Payment</button>
          </div>
        </div>
      )}
    </div>
  );
}
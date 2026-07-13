const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Package, Lock, CreditCard, Star, FileText, IndianRupee, Clock, CheckCircle, Truck, MapPin, Calendar, Search, Ticket } from "lucide-react";

export default function LoadCustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("bookings");

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await db.entities.LoadBooking.filter({ customer_id: user?.id || "" }, "-created_date", 200);
      setBookings(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading dashboard...</div>;

  const unlocked = bookings.filter((b) => b.unlocked);
  const paidBookings = bookings.filter((b) => b.payment_status === "Paid");
  const totalSpent = paidBookings.reduce((s, b) => s + (b.unlock_fee || 0), 0);
  const completed = bookings.filter((b) => b.status === "Completed");
  const inProgress = bookings.filter((b) => ["Requested", "Accepted", "Booked", "In Transit"].includes(b.status));

  const stats = [
    { label: "My Bookings", value: bookings.length, icon: Package, color: "bg-blue-50 text-blue-600" },
    { label: "Unlocked Loads", value: unlocked.length, icon: Lock, color: "bg-amber-50 text-amber-600" },
    { label: "Total Spent", value: `₹${totalSpent.toLocaleString("en-IN")}`, icon: IndianRupee, color: "bg-green-50 text-green-600" },
    { label: "Completed", value: completed.length, icon: CheckCircle, color: "bg-emerald-50 text-emerald-600" },
  ];

  const tabs = [
    { key: "bookings", label: "My Bookings", icon: Package },
    { key: "unlocked", label: "Unlocked Loads", icon: Lock },
    { key: "payments", label: "Payment History", icon: CreditCard },
    { key: "invoices", label: "Invoices", icon: FileText },
  ];

  const list = tab === "unlocked" ? unlocked : tab === "payments" ? paidBookings : tab === "invoices" ? paidBookings : bookings;

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl font-bold text-white">My Cargo Bookings</h1>
            <p className="text-sm text-white/60">Track your bookings, unlocked loads, and payments</p>
          </div>
          <Link to="/cargo/browse-loads" className="flex items-center gap-1.5 bg-[#c9a227] hover:bg-[#b8931f] text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            <Search size={16} /> Browse Loads
          </Link>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className={`w-8 h-8 ${s.color} rounded-lg flex items-center justify-center mb-2`}><s.icon size={16} /></div>
              <p className="text-lg font-bold text-gray-800">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Active shipments */}
        {inProgress.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2"><Truck size={14} className="text-blue-600" /><h2 className="font-heading font-semibold text-gray-800 text-sm">Active Shipments</h2></div>
            <div className="divide-y divide-gray-50">
              {inProgress.map((b) => (
                <div key={b.id} className="flex items-center justify-between px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate flex items-center gap-1"><MapPin size={10} className="text-green-600" /> {b.route_from} → {b.route_to}</p>
                    <p className="text-xs text-gray-400">{b.departure_date} • {b.vehicle_type}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ml-3 ${b.status === "In Transit" ? "bg-indigo-100 text-indigo-700" : b.status === "Booked" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"}`}>{b.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${tab === t.key ? "border-[#c9a227] text-[#0a3d2e]" : "border-transparent text-gray-400 hover:text-gray-600"}`}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* List */}
        {list.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Package size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nothing here yet</p>
            <Link to="/cargo/browse-loads" className="inline-flex items-center gap-1 mt-3 text-[#c9a227] text-sm font-medium"><Search size={14} /> Browse available loads</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${b.status === "Completed" ? "bg-green-100 text-green-700" : b.status === "In Transit" ? "bg-indigo-100 text-indigo-700" : b.status === "Requested" ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"}`}>{b.status}</span>
                      {b.unlocked && <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5"><Lock size={8} /> Unlocked</span>}
                      {b.payment_status === "Paid" && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full">Paid</span>}
                    </div>
                    <p className="font-semibold text-gray-800 text-sm flex items-center gap-1"><MapPin size={12} className="text-green-600" /> {b.route_from} → {b.route_to}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar size={10} /> {b.departure_date}</span>
                      <span className="flex items-center gap-1"><Truck size={10} /> {b.vehicle_type}</span>
                      <span className="flex items-center gap-1"><Package size={10} /> {b.available_space}</span>
                      {b.invoice_number && <span className="flex items-center gap-1"><FileText size={10} /> {b.invoice_number}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#0a3d2e]">₹{b.unlock_fee || 199}</p>
                    <p className="text-[10px] text-gray-400">unlock fee</p>
                    {b.agreed_price > 0 && <p className="text-xs text-gray-500 mt-1">+ ₹{b.agreed_price} transport</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Support */}
        <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading font-semibold text-white flex items-center gap-2"><Ticket size={16} /> Need Help?</h3>
            <p className="text-sm text-white/60 mt-0.5">Contact support for any booking or payment issues</p>
          </div>
          <Link to="/cargo/share-home" className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">CargoLink Home</Link>
        </div>
      </div>
    </div>
  );
}
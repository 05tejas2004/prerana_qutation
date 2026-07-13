const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Truck, Plus, Pause, Play, Trash2, Eye, Users, CheckCircle, Clock, Star, IndianRupee, TrendingUp, Package, Edit3, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function LoadOwnerDashboard() {
  const { user } = useAuth();
  const [loads, setLoads] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("loads");

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [myLoads, allBookings] = await Promise.all([
        db.entities.SharedLoad.filter({ owner_id: user?.id || "" }, "-created_date", 200).catch(() => []),
        db.entities.LoadBooking.filter({ load_owner_id: user?.id || "" }, "-created_date", 200).catch(() => []),
      ]);
      setLoads(myLoads);
      setBookings(allBookings);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await db.entities.SharedLoad.update(id, { status });
      setLoads((prev) => prev.map((l) => l.id === id ? { ...l, status } : l));
      toast.success(`Load ${status.toLowerCase()}`);
    } catch (e) { toast.error("Failed to update"); }
  };

  const deleteLoad = async (id) => {
    if (!confirm("Delete this load listing?")) return;
    try {
      await db.entities.SharedLoad.delete(id);
      setLoads((prev) => prev.filter((l) => l.id !== id));
      toast.success("Load deleted");
    } catch (e) { toast.error("Failed to delete"); }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await db.entities.LoadBooking.update(id, { status });
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
      toast.success(`Booking ${status.toLowerCase()}`);
    } catch (e) { toast.error("Failed to update"); }
  };

  const stats = {
    total: loads.length,
    active: loads.filter((l) => l.status === "Active").length,
    booked: loads.filter((l) => l.status === "Booked").length,
    completed: loads.filter((l) => l.status === "Completed").length,
    revenue: bookings.filter((b) => b.payment_status === "Paid").reduce((s, b) => s + (b.unlock_fee || 0) + (b.agreed_price || 0), 0),
    pendingRequests: bookings.filter((b) => b.status === "Requested").length,
    customers: new Set(bookings.map((b) => b.customer_id)).size,
    avgRating: loads.length > 0 ? (loads.reduce((s, l) => s + (l.owner_rating || 0), 0) / loads.length).toFixed(1) : "0.0",
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading dashboard...</div>;

  const statCards = [
    { label: "Total Trips", value: stats.total, icon: Truck, color: "bg-blue-50 text-blue-600" },
    { label: "Active Loads", value: stats.active, icon: Package, color: "bg-amber-50 text-amber-600" },
    { label: "Completed", value: stats.completed, icon: CheckCircle, color: "bg-green-50 text-green-600" },
    { label: "Revenue Earned", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: IndianRupee, color: "bg-emerald-50 text-emerald-600" },
    { label: "Pending Requests", value: stats.pendingRequests, icon: Clock, color: "bg-orange-50 text-orange-600" },
    { label: "Total Customers", value: stats.customers, icon: Users, color: "bg-purple-50 text-purple-600" },
    { label: "Avg Rating", value: stats.avgRating, icon: Star, color: "bg-yellow-50 text-yellow-600" },
    { label: "Booked", value: stats.booked, icon: TrendingUp, color: "bg-indigo-50 text-indigo-600" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-heading text-xl font-bold text-white">Vehicle Owner Dashboard</h1>
            <p className="text-sm text-white/60">Manage your shared loads and track earnings</p>
          </div>
          <Link to="/cargo/share-load" className="flex items-center gap-1.5 bg-[#c9a227] hover:bg-[#b8931f] text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            <Plus size={16} /> New Load
          </Link>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statCards.map((s) => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className={`w-8 h-8 ${s.color} rounded-lg flex items-center justify-center mb-2`}><s.icon size={16} /></div>
              <p className="text-lg font-bold text-gray-800">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {[
            { key: "loads", label: "My Loads", icon: Package },
            { key: "requests", label: "Booking Requests", icon: Users },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-[#c9a227] text-[#0a3d2e]" : "border-transparent text-gray-400 hover:text-gray-600"}`}
            >
              <t.icon size={14} /> {t.label}
              {t.key === "requests" && stats.pendingRequests > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full">{stats.pendingRequests}</span>
              )}
            </button>
          ))}
        </div>

        {tab === "loads" && (
          <div className="space-y-3">
            {loads.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                <Truck size={40} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No loads published yet</p>
                <Link to="/cargo/share-load" className="inline-flex items-center gap-1 mt-3 text-[#c9a227] text-sm font-medium"><Plus size={14} /> Publish your first load</Link>
              </div>
            ) : (
              loads.map((load) => (
                <div key={load.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-[#0a3d2e]/10 text-[#0a3d2e] text-xs px-2 py-0.5 rounded-full font-medium">{load.vehicle_type}</span>
                        <StatusBadge status={load.status} />
                      </div>
                      <p className="font-semibold text-gray-800 text-sm">{load.current_location} → {load.destination}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Departs: {load.departure_date} at {load.departure_time} • {load.available_space} available</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Eye size={10} /> {load.views || 0} views</span>
                        <span className="flex items-center gap-1"><IndianRupee size={10} /> {load.pricing_type === "Fixed" ? `₹${load.fixed_price}` : `₹${load.price_per_kg}/kg`}</span>
                        {load.owner_rating > 0 && <span className="flex items-center gap-1"><Star size={10} className="text-amber-400 fill-amber-400" /> {load.owner_rating.toFixed(1)}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link to={`/cargo/loads/${load.id}`} className="p-2 text-gray-400 hover:text-[#0a3d2e] hover:bg-gray-50 rounded-lg" title="View"><Eye size={14} /></Link>
                      {load.status === "Active" && (
                        <button onClick={() => updateStatus(load.id, "Paused")} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg" title="Pause"><Pause size={14} /></button>
                      )}
                      {load.status === "Paused" && (
                        <button onClick={() => updateStatus(load.id, "Active")} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Resume"><Play size={14} /></button>
                      )}
                      <button onClick={() => deleteLoad(load.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "requests" && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                <Users size={40} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No booking requests yet</p>
              </div>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={b.status} />
                        {b.payment_status === "Paid" && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full">Paid ₹{b.unlock_fee}</span>}
                      </div>
                      <p className="font-semibold text-gray-800 text-sm">{b.route_from} → {b.route_to}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Customer: {b.customer_name} • {b.departure_date}</p>
                      {b.invoice_number && <p className="text-xs text-gray-400 mt-0.5">Invoice: {b.invoice_number}</p>}
                    </div>
                    {b.status === "Requested" && (
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" onClick={() => updateBookingStatus(b.id, "Accepted")} className="bg-green-600 hover:bg-green-700 h-8"><CheckCircle size={12} /> Accept</Button>
                        <Button size="sm" variant="outline" onClick={() => updateBookingStatus(b.id, "Rejected")} className="h-8 text-red-600 border-red-200"><XCircle size={12} /> Reject</Button>
                      </div>
                    )}
                    {b.status === "Accepted" && (
                      <Button size="sm" onClick={() => updateBookingStatus(b.id, "Booked")} className="bg-[#0a3d2e] hover:bg-[#0d4f3c] h-8">Mark Booked</Button>
                    )}
                    {b.status === "Booked" && (
                      <Button size="sm" onClick={() => updateBookingStatus(b.id, "In Transit")} className="bg-blue-600 hover:bg-blue-700 h-8">Mark In Transit</Button>
                    )}
                    {b.status === "In Transit" && (
                      <Button size="sm" onClick={() => updateBookingStatus(b.id, "Completed")} className="bg-green-600 hover:bg-green-700 h-8">Mark Completed</Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-green-100 text-green-700",
    Paused: "bg-amber-100 text-amber-700",
    Booked: "bg-blue-100 text-blue-700",
    Completed: "bg-gray-100 text-gray-600",
    Cancelled: "bg-red-100 text-red-700",
    Requested: "bg-orange-100 text-orange-700",
    Accepted: "bg-blue-100 text-blue-700",
    Rejected: "bg-red-100 text-red-700",
    "In Transit": "bg-indigo-100 text-indigo-700",
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${styles[status] || "bg-gray-100 text-gray-600"}`}>{status}</span>;
}
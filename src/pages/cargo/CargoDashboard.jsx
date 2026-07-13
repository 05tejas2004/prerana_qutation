const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { Truck, Package, CheckCircle, XCircle, Users, TrendingUp, Route, Star } from 'lucide-react';

export default function CargoDashboard() {
  const [stats, setStats] = useState({ total: 0, running: 0, completed: 0, cancelled: 0, customers: 0, providers: 0, vehicles: 0, revenue: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [bookings, providers, vehicles] = await Promise.all([
        db.entities.CargoBooking.list('-created_date', 200),
        db.entities.CargoProvider.list(),
        db.entities.CargoVehicle.list(),
      ]);
      setRecent(bookings.slice(0, 5));
      setStats({
        total: bookings.length,
        running: bookings.filter(b => ['Accepted','Vehicle Assigned','Driver Started','In Transit','Goods Loaded'].includes(b.status)).length,
        completed: bookings.filter(b => b.status === 'Completed').length,
        cancelled: bookings.filter(b => b.status === 'Cancelled').length,
        customers: new Set(bookings.map(b => b.customer_id)).size,
        providers: providers.length,
        vehicles: vehicles.length,
        revenue: bookings.filter(b => b.payment_status === 'Paid').reduce((a, b) => a + (b.estimated_price || 0), 0),
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading CargoLink dashboard...</div></div>;

  const cards = [
    { label: 'Total Bookings', value: stats.total, icon: Package, color: 'bg-blue-50 text-blue-600' },
    { label: 'Running Shipments', value: stats.running, icon: Truck, color: 'bg-orange-50 text-orange-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
    { label: 'Cancelled', value: stats.cancelled, icon: XCircle, color: 'bg-red-50 text-red-600' },
    { label: 'Customers', value: stats.customers, icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Transport Providers', value: stats.providers, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Vehicles', value: stats.vehicles, icon: Truck, color: 'bg-teal-50 text-teal-600' },
    { label: 'Revenue', value: `₹${stats.revenue.toLocaleString()}`, icon: TrendingUp, color: 'bg-green-50 text-green-600' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0a3d2e]">Prerana CargoLink</h1>
        <p className="text-sm text-gray-500">Connecting Goods with Trusted Transport Partners</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl shadow-sm p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${c.color}`}><c.icon size={20} /></div>
            <p className="text-2xl font-bold text-gray-800">{c.value}</p>
            <p className="text-xs text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b"><h2 className="font-semibold text-gray-800">Recent Bookings</h2></div>
        <div className="divide-y">
          {recent.map(b => (
            <div key={b.id} className="flex items-center gap-3 px-5 py-3">
              <div className="w-9 h-9 rounded-lg bg-[#0a3d2e]/10 flex items-center justify-center"><Truck size={16} className="text-[#0a3d2e]" /></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{b.booking_number}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1"><Route size={10} /> {b.pickup_location} → {b.drop_location}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${b.status === 'Completed' ? 'bg-green-100 text-green-700' : b.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{b.status}</span>
            </div>
          ))}
          {recent.length === 0 && <p className="text-center py-8 text-gray-400">No bookings yet</p>}
        </div>
      </div>
    </div>
  );
}
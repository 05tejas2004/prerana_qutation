const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useAuth } from '@/lib/AuthContext';
import { IndianRupee, TrendingUp, Clock, CheckCircle, Wallet } from 'lucide-react';

export default function CargoPayments() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadBookings(); }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    try {
      const all = await db.entities.CargoBooking.list('-created_date', 200);
      const mine = all.filter(b => b.customer_id === user.id || b.provider_id === user.id || user.role === 'super_admin' || user.role === 'admin');
      setBookings(mine);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading payments...</div></div>;

  const completed = bookings.filter(b => b.payment_status === 'Paid');
  const pending = bookings.filter(b => b.payment_status === 'Pending' && b.status !== 'Cancelled');
  const totalEarnings = completed.reduce((a, b) => a + (b.estimated_price || 0), 0);
  const pendingAmount = pending.reduce((a, b) => a + (b.estimated_price || 0), 0);
  const todayEarnings = completed.filter(b => new Date(b.created_date).toDateString() === new Date().toDateString()).reduce((a, b) => a + (b.estimated_price || 0), 0);

  const cards = [
    { label: 'Total Earnings', value: `₹${totalEarnings.toLocaleString()}`, icon: IndianRupee, color: 'bg-green-50 text-green-600' },
    { label: "Today's Earnings", value: `₹${todayEarnings.toLocaleString()}`, icon: TrendingUp, color: 'bg-blue-50 text-blue-600' },
    { label: 'Pending Payments', value: `₹${pendingAmount.toLocaleString()}`, icon: Clock, color: 'bg-orange-50 text-orange-600' },
    { label: 'Completed Trips', value: completed.length, icon: CheckCircle, color: 'bg-teal-50 text-teal-600' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Payments</h1><p className="text-sm text-gray-500">Track your earnings and transactions</p></div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl shadow-sm p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${c.color}`}><c.icon size={20} /></div>
            <p className="text-xl font-bold text-gray-800">{c.value}</p>
            <p className="text-xs text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b"><h2 className="font-semibold text-gray-800">Transaction History</h2></div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Booking</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Route</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Amount</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Method</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {bookings.filter(b => b.estimated_price > 0).map(b => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{b.booking_number}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.pickup_location} → {b.drop_location}</td>
                <td className="px-4 py-3 text-sm font-medium text-[#0a3d2e]">₹{(b.estimated_price || 0).toLocaleString()}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.payment_method}</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${b.payment_status === 'Paid' ? 'bg-green-100 text-green-700' : b.payment_status === 'Failed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{b.payment_status}</span></td>
              </tr>
            ))}
            {bookings.filter(b => b.estimated_price > 0).length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-gray-400"><Wallet size={32} className="mx-auto mb-2 opacity-30" />No transactions yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Search, Package, Truck, MapPin, Calendar, IndianRupee } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const STATUS_COLORS = {
  'Requested': 'bg-gray-100 text-gray-700', 'Accepted': 'bg-blue-100 text-blue-700',
  'In Transit': 'bg-orange-100 text-orange-700', 'Completed': 'bg-green-100 text-green-700', 'Cancelled': 'bg-red-100 text-red-700',
};

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => { loadBookings(); }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    try {
      const all = await db.entities.CargoBooking.list('-created_date', 100);
      const mine = all.filter(b => b.customer_id === user.id || b.provider_id === user.id || user.role === 'super_admin' || user.role === 'admin');
      setBookings(mine);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const filtered = bookings.filter(b => {
    const ms = !search || b.booking_number?.toLowerCase().includes(search.toLowerCase()) || b.pickup_location?.toLowerCase().includes(search.toLowerCase()) || b.drop_location?.toLowerCase().includes(search.toLowerCase());
    const mst = filterStatus === 'all' || b.status === filterStatus;
    return ms && mst;
  });

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading bookings...</div></div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">My Bookings</h1><p className="text-sm text-gray-500">Track your transport bookings</p></div>
        <Link to="/cargo/book"><Button className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><Package size={16} /> New Booking</Button></Link>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search bookings..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Requested">Requested</SelectItem>
            <SelectItem value="Accepted">Accepted</SelectItem>
            <SelectItem value="In Transit">In Transit</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map(b => (
          <div key={b.id} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">{b.booking_number}</p>
                <p className="text-xs text-gray-400">{new Date(b.created_date).toLocaleDateString()}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}>{b.status}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
              <span className="flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> {b.pickup_location} → {b.drop_location}</span>
              <span className="flex items-center gap-1"><Truck size={14} className="text-gray-400" /> {b.vehicle_required}</span>
              <span className="flex items-center gap-1"><Calendar size={14} className="text-gray-400" /> {b.pickup_date}</span>
              {b.estimated_price > 0 && <span className="flex items-center gap-1 font-medium text-[#0a3d2e]"><IndianRupee size={14} /> {b.estimated_price.toLocaleString()}</span>}
            </div>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <span className="text-xs text-gray-400">Goods: {b.goods_category} • Weight: {b.weight || 'N/A'}</span>
              <div className="flex-1" />
              <Link to={`/cargo/messages?booking=${b.id}`}><Button variant="outline" size="sm">Messages</Button></Link>
              {b.status === 'Completed' && <Link to={`/cargo/ratings?booking=${b.id}`}><Button variant="outline" size="sm">Rate</Button></Link>}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Package size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 mb-3">No bookings found</p>
            <Link to="/cargo/book"><Button className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90">Book Transport</Button></Link>
          </div>
        )}
      </div>
    </div>
  );
}
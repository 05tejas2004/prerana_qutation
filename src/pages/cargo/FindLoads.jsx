const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useAuth } from '@/lib/AuthContext';
import { Package, MapPin, Truck, Calendar, IndianRupee, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function FindLoads() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterVehicle, setFilterVehicle] = useState('all');

  useEffect(() => { loadBookings(); }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    try {
      const all = await db.entities.CargoBooking.list('-created_date', 100);
      const available = all.filter(b => b.status === 'Requested' && (!b.provider_id || b.provider_id === ''));
      setBookings(available);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleAccept = async (booking) => {
    try {
      await db.entities.CargoBooking.update(booking.id, { provider_id: user.id, provider_name: user.full_name || user.email, status: 'Accepted' });
      await db.entities.ActivityLog.create({
        action: 'Cargo Booking Accepted', performed_by: user?.full_name || user?.email, performed_by_id: user?.id,
        entity_type: 'CargoBooking', entity_id: booking.id, details: `Accepted booking ${booking.booking_number}`,
      });
      loadBookings();
    } catch (e) { console.error(e); }
  };

  const filtered = bookings.filter(b => filterVehicle === 'all' || b.vehicle_required === filterVehicle);

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading available loads...</div></div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Find Loads</h1><p className="text-sm text-gray-500">Browse available transport requests</p></div>
        <Select value={filterVehicle} onValueChange={setFilterVehicle}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Vehicles</SelectItem>
            <SelectItem value="Mini Truck">Mini Truck</SelectItem>
            <SelectItem value="Pickup">Pickup</SelectItem>
            <SelectItem value="Tata Ace">Tata Ace</SelectItem>
            <SelectItem value="Truck">Truck</SelectItem>
            <SelectItem value="Tempo">Tempo</SelectItem>
            <SelectItem value="Container">Container</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(b => (
          <div key={b.id} className="bg-white rounded-xl shadow-sm p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-800">{b.booking_number}</p>
                <p className="text-xs text-gray-400">{b.goods_category}</p>
              </div>
              <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">{b.vehicle_required}</span>
            </div>
            <div className="space-y-1.5 text-sm text-gray-600">
              <p className="flex items-center gap-2"><MapPin size={14} className="text-gray-400" /> {b.pickup_location} → {b.drop_location}</p>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1"><Calendar size={14} className="text-gray-400" /> {b.pickup_date}</span>
                <span className="flex items-center gap-1"><Package size={14} className="text-gray-400" /> {b.weight || 'N/A'} kg</span>
              </div>
              {b.preferred_budget > 0 && <p className="flex items-center gap-1 font-medium text-[#0a3d2e]"><IndianRupee size={14} /> Budget: {b.preferred_budget.toLocaleString()}</p>}
            </div>
            <div className="flex gap-2 pt-2 border-t">
              <Button size="sm" className="flex-1 bg-[#0a3d2e] hover:bg-[#0a3d2e]/90" onClick={() => handleAccept(b)}><Check size={14} /> Accept Load</Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full bg-white rounded-xl shadow-sm p-12 text-center">
            <Package size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400">No loads available right now</p>
          </div>
        )}
      </div>
    </div>
  );
}
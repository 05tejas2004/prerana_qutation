const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Truck, Phone, Clock, Navigation, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STATUS_TIMELINE = ['Requested','Accepted','Vehicle Assigned','Driver Started','Reached Pickup','Goods Loaded','In Transit','Reached Destination','Goods Delivered','Completed'];

export default function LiveTracking() {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (bookingId) loadBooking(); }, [bookingId]);

  const loadBooking = async () => {
    try {
      const b = await db.entities.CargoBooking.get(bookingId);
      setBooking(b);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const updateStatus = async (status) => {
    try { await db.entities.CargoBooking.update(bookingId, { status }); loadBooking(); } catch (e) { console.error(e); }
  };

  if (!bookingId) return (
    <div className="p-6 text-center">
      <Navigation size={40} className="mx-auto text-gray-300 mb-3" />
      <p className="text-gray-400">Select a booking to track</p>
    </div>
  );
  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading tracking...</div></div>;
  if (!booking) return <div className="p-6 text-center text-gray-400">Booking not found</div>;

  const currentStep = STATUS_TIMELINE.indexOf(booking.status);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}><ArrowLeft size={16} /></Button>
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Live Tracking</h1><p className="text-sm text-gray-500">{booking.booking_number}</p></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#0a3d2e]/10 flex items-center justify-center"><Truck size={24} className="text-[#0a3d2e]" /></div>
            <div>
              <p className="font-semibold text-gray-800">{booking.vehicle_required} • {booking.vehicle_number || 'Unassigned'}</p>
              <p className="text-xs text-gray-400">{booking.provider_name || 'Awaiting provider'}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${booking.status === 'Completed' ? 'bg-green-100 text-green-700' : booking.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{booking.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2"><MapPin size={14} className="text-gray-400" /><div><p className="text-gray-400 text-xs">From</p><p className="font-medium">{booking.pickup_location}</p></div></div>
          <div className="flex items-center gap-2"><MapPin size={14} className="text-gray-400" /><div><p className="text-gray-400 text-xs">To</p><p className="font-medium">{booking.drop_location}</p></div></div>
        </div>
        {booking.provider_name && <div className="flex items-center gap-2 text-sm"><Phone size={14} className="text-gray-400" /><span className="text-gray-600">Contact: {booking.provider_name}</span></div>}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Status Timeline</h2>
        <div className="space-y-3">
          {STATUS_TIMELINE.map((step, i) => {
            const done = i <= currentStep;
            const isCurrent = i === currentStep;
            return (
              <div key={step} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${done ? 'bg-[#0a3d2e] text-white' : 'bg-gray-100 text-gray-400'} ${isCurrent ? 'ring-4 ring-[#0a3d2e]/20' : ''}`}>
                  {done ? '✓' : i + 1}
                </div>
                <div className={`flex-1 ${i < STATUS_TIMELINE.length - 1 ? 'border-l-2 ml-4 -ml-3.5 pl-7 pb-3' : ''} ${done ? 'border-[#0a3d2e]' : 'border-gray-100'}`}>
                  <p className={`text-sm ${done ? 'font-medium text-gray-800' : 'text-gray-400'}`}>{step}</p>
                </div>
              </div>
            );
          })}
        </div>
        {booking.status !== 'Completed' && booking.status !== 'Cancelled' && (
          <div className="mt-6 pt-4 border-t flex gap-2">
            <Button size="sm" className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90" onClick={() => updateStatus(STATUS_TIMELINE[Math.min(currentStep + 1, STATUS_TIMELINE.length - 1)])}>
              <Clock size={14} /> Advance Status
            </Button>
            <Button size="sm" variant="destructive" onClick={() => updateStatus('Cancelled')}>Cancel</Button>
          </div>
        )}
      </div>
    </div>
  );
}
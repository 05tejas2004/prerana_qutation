const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Star, ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function CargoRatings() {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking');
  const { user } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ driver_rating: 5, vehicle_rating: 5, overall_rating: 5, comment: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { loadData(); }, [bookingId]);

  const loadData = async () => {
    if (!bookingId) { setLoading(false); return; }
    try {
      const b = await db.entities.CargoBooking.get(bookingId);
      setBooking(b);
      const r = await db.entities.CargoRating.filter({ booking_id: bookingId });
      setRatings(r);
      if (r.some(r => r.rated_by_id === user?.id)) setSubmitted(true);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await db.entities.CargoRating.create({
        booking_id: bookingId, rated_by_id: user.id, rated_by_name: user.full_name || user.email, rated_by_role: user.role,
        target_id: booking.provider_id, target_name: booking.provider_name,
        driver_rating: form.driver_rating, vehicle_rating: form.vehicle_rating, overall_rating: form.overall_rating, comment: form.comment,
      });
      setSubmitted(true); loadData();
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading ratings...</div></div>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}><ArrowLeft size={16} /></Button>
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Ratings & Reviews</h1>{booking && <p className="text-sm text-gray-500">{booking.booking_number}</p>}</div>
      </div>

      {bookingId && !submitted && booking && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Rate Your Experience</h2>
          {['driver_rating', 'vehicle_rating', 'overall_rating'].map(field => (
            <div key={field}>
              <Label>{field.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</Label>
              <div className="flex gap-1 mt-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button" onClick={() => setForm(p => ({ ...p, [field]: n }))}>
                    <Star size={24} className={n <= form[field] ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div><Label>Comment</Label><Textarea rows={3} value={form.comment} onChange={e => setForm(p => ({ ...p, comment: e.target.value }))} placeholder="Share your experience..." /></div>
          <Button type="submit" className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><Send size={16} /> Submit Rating</Button>
        </form>
      )}

      {submitted && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <Star size={32} className="mx-auto text-green-500 fill-green-500 mb-2" />
          <p className="text-green-700 font-medium">Thank you for your rating!</p>
        </div>
      )}

      <div className="space-y-3">
        {ratings.map(r => (
          <div key={r.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#0a3d2e] text-white flex items-center justify-center text-sm font-bold">{r.rated_by_name?.charAt(0)}</div>
                <span className="text-sm font-medium text-gray-800">{r.rated_by_name}</span>
              </div>
              <div className="flex items-center gap-1"><Star size={14} className="text-yellow-400 fill-yellow-400" /><span className="text-sm font-medium">{r.overall_rating}.0</span></div>
            </div>
            {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
            <div className="flex gap-4 mt-2 text-xs text-gray-400">
              <span>Driver: {r.driver_rating}/5</span><span>Vehicle: {r.vehicle_rating}/5</span>
            </div>
          </div>
        ))}
        {ratings.length === 0 && !bookingId && <p className="text-center text-gray-400 py-8">No ratings yet</p>}
      </div>
    </div>
  );
}
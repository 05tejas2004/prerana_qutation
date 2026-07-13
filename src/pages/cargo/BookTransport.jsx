const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Upload, X, Save, ArrowLeft, Truck } from 'lucide-react';

const GOODS_CATEGORIES = ['Furniture','Electronics','Construction Materials','Industrial Goods','Agriculture','Household Items','Machinery','Food Products','Medical Supplies','Retail Products','Documents','Fragile Items','Chemicals','Other'];
const VEHICLE_TYPES = ['Bike','Auto','Mini Truck','Pickup','Tata Ace','Bolero Pickup','Tempo','Truck','Container','Trailer','Other'];

const genBookingNo = () => `CBL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

export default function BookTransport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    pickup_location: '', drop_location: '', pickup_date: '', pickup_time: '',
    goods_category: 'Household Items', weight: '', length: '', width: '', height: '',
    vehicle_required: 'Mini Truck', loading_help: false, unloading_help: false, insurance_required: false,
    goods_photos: [], documents: [], estimated_value: 0, preferred_budget: 0, special_requirements: '',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleUpload = async (e, field) => {
    const files = Array.from(e.target.files); if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const f of files) { const { file_url } = await db.integrations.Core.UploadFile({ file: f }); urls.push({ name: f.name, url: file_url }); }
      set(field, [...form[field], ...urls]);
    } catch (e) { console.error(e); } finally { setUploading(false); }
  };
  const removeFile = (field, i) => set(field, form[field].filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await db.entities.CargoBooking.create({
        booking_number: genBookingNo(),
        customer_id: user?.id, customer_name: user?.full_name || user?.email, customer_phone: '',
        pickup_location: form.pickup_location, drop_location: form.drop_location,
        pickup_date: form.pickup_date, pickup_time: form.pickup_time,
        goods_category: form.goods_category, weight: form.weight, length: form.length, width: form.width, height: form.height,
        vehicle_required: form.vehicle_required,
        loading_help: form.loading_help, unloading_help: form.unloading_help, insurance_required: form.insurance_required,
        goods_photos: JSON.stringify(form.goods_photos), documents: JSON.stringify(form.documents),
        estimated_value: form.estimated_value, preferred_budget: form.preferred_budget,
        special_requirements: form.special_requirements, status: 'Requested', payment_status: 'Pending',
      });
      await db.entities.ActivityLog.create({
        action: 'Cargo Booking Created', performed_by: user?.full_name || user?.email, performed_by_id: user?.id,
        entity_type: 'CargoBooking', details: `Booking from ${form.pickup_location} to ${form.drop_location}`,
      });
      navigate('/cargo/my-bookings');
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/cargo')}><ArrowLeft size={16} /></Button>
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Book Transport</h1><p className="text-sm text-gray-500">Ship your goods with trusted transport partners</p></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Route Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Pickup Location *</Label><Input required value={form.pickup_location} onChange={e => set('pickup_location', e.target.value)} placeholder="Enter pickup address" /></div>
            <div><Label>Drop Location *</Label><Input required value={form.drop_location} onChange={e => set('drop_location', e.target.value)} placeholder="Enter drop address" /></div>
            <div><Label>Pickup Date *</Label><Input type="date" required value={form.pickup_date} onChange={e => set('pickup_date', e.target.value)} /></div>
            <div><Label>Pickup Time</Label><Input type="time" value={form.pickup_time} onChange={e => set('pickup_time', e.target.value)} /></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Goods Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Goods Category</Label>
              <Select value={form.goods_category} onValueChange={v => set('goods_category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{GOODS_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Vehicle Required</Label>
              <Select value={form.vehicle_required} onValueChange={v => set('vehicle_required', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{VEHICLE_TYPES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Weight (kg)</Label><Input type="number" value={form.weight} onChange={e => set('weight', e.target.value)} placeholder="e.g. 500" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><Label>Length</Label><Input value={form.length} onChange={e => set('length', e.target.value)} placeholder="ft" /></div>
              <div><Label>Width</Label><Input value={form.width} onChange={e => set('width', e.target.value)} placeholder="ft" /></div>
              <div><Label>Height</Label><Input value={form.height} onChange={e => set('height', e.target.value)} placeholder="ft" /></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 pt-2">
            <div className="flex items-center gap-2"><Switch checked={form.loading_help} onCheckedChange={v => set('loading_help', v)} /><Label>Loading Help</Label></div>
            <div className="flex items-center gap-2"><Switch checked={form.unloading_help} onCheckedChange={v => set('unloading_help', v)} /><Label>Unloading Help</Label></div>
            <div className="flex items-center gap-2"><Switch checked={form.insurance_required} onCheckedChange={v => set('insurance_required', v)} /><Label>Insurance Required</Label></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Budget & Attachments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Estimated Value (₹)</Label><Input type="number" value={form.estimated_value} onChange={e => set('estimated_value', Number(e.target.value))} /></div>
            <div><Label>Preferred Budget (₹)</Label><Input type="number" value={form.preferred_budget} onChange={e => set('preferred_budget', Number(e.target.value))} /></div>
          </div>
          <div><Label>Special Requirements</Label><Textarea rows={2} value={form.special_requirements} onChange={e => set('special_requirements', e.target.value)} placeholder="Any special handling instructions..." /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['goods_photos', 'documents'].map(field => (
              <div key={field}>
                <Label>{field === 'goods_photos' ? 'Upload Goods Photos' : 'Upload Documents'}</Label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-3">
                  <input type="file" multiple accept={field === 'goods_photos' ? 'image/*' : '.pdf,.doc,.docx,.txt,.zip'} onChange={e => handleUpload(e, field)} className="w-full text-sm" disabled={uploading} />
                  {form[field].length > 0 && (
                    <div className="mt-2 space-y-1">
                      {form[field].map((f, i) => (
                        <div key={i} className="flex items-center justify-between bg-gray-50 rounded px-2 py-1">
                          <a href={f.url} target="_blank" className="text-xs text-blue-600 truncate">{f.name}</a>
                          <button type="button" onClick={() => removeFile(field, i)} className="text-red-400"><X size={12} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {uploading && <p className="text-xs text-blue-500">Uploading...</p>}
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/cargo')}>Cancel</Button>
          <Button type="submit" disabled={saving || !form.pickup_location || !form.drop_location} className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><Save size={16} /> {saving ? 'Submitting...' : 'Submit Booking'}</Button>
        </div>
      </form>
    </div>
  );
}
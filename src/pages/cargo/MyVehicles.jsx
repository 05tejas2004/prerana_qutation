const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Truck, Plus, Upload, X, Trash2, Edit } from 'lucide-react';

const VEHICLE_TYPES = ['Bike','Auto','Mini Truck','Pickup','Tata Ace','Bolero Pickup','Tempo','Truck','Container','Trailer','Other'];

export default function MyVehicles() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ vehicle_type: 'Mini Truck', vehicle_number: '', vehicle_capacity: '', current_location: '', available_routes: '', vehicle_image_url: '' });

  useEffect(() => { loadVehicles(); }, [user]);

  const loadVehicles = async () => {
    if (!user) return;
    try {
      const all = await db.entities.CargoVehicle.list('-created_date', 100);
      const mine = all.filter(v => v.provider_id === user.id || user.role === 'super_admin' || user.role === 'admin');
      setVehicles(mine);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    try { const { file_url } = await db.integrations.Core.UploadFile({ file }); set('vehicle_image_url', file_url); }
    catch (e) { console.error(e); } finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await db.entities.CargoVehicle.create({
        provider_id: user.id, provider_name: user.full_name || user.email,
        ...form, approval_status: 'Pending', status: 'Available',
      });
      setForm({ vehicle_type: 'Mini Truck', vehicle_number: '', vehicle_capacity: '', current_location: '', available_routes: '', vehicle_image_url: '' });
      setShowForm(false); loadVehicles();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return;
    try { await db.entities.CargoVehicle.delete(id); loadVehicles(); } catch (e) { console.error(e); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading vehicles...</div></div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-[#0a3d2e]">My Vehicles</h1><p className="text-sm text-gray-500">Manage your transport fleet</p></div>
        <Button className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90" onClick={() => setShowForm(!showForm)}><Plus size={16} /> Add Vehicle</Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Register Vehicle</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Vehicle Type</Label>
              <Select value={form.vehicle_type} onValueChange={v => set('vehicle_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{VEHICLE_TYPES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Vehicle Number *</Label><Input required value={form.vehicle_number} onChange={e => set('vehicle_number', e.target.value)} placeholder="KA01AB1234" /></div>
            <div><Label>Capacity</Label><Input value={form.vehicle_capacity} onChange={e => set('vehicle_capacity', e.target.value)} placeholder="e.g. 1 Ton" /></div>
            <div><Label>Current Location</Label><Input value={form.current_location} onChange={e => set('current_location', e.target.value)} placeholder="City" /></div>
            <div className="md:col-span-2"><Label>Available Routes</Label><Input value={form.available_routes} onChange={e => set('available_routes', e.target.value)} placeholder="e.g. Bangalore to Mysore, Bangalore to Chennai" /></div>
          </div>
          <div>
            <Label>Vehicle Image</Label>
            <div className="flex items-center gap-3">
              <input type="file" accept="image/*" onChange={handleUpload} className="text-sm" disabled={uploading} />
              {form.vehicle_image_url && <img src={form.vehicle_image_url} className="w-16 h-16 object-cover rounded-lg" />}
            </div>
          </div>
          <div className="flex gap-2"><Button type="submit" className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90">Save Vehicle</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button></div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map(v => (
          <div key={v.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-32 bg-gray-100 flex items-center justify-center">
              {v.vehicle_image_url ? <img src={v.vehicle_image_url} className="w-full h-full object-cover" /> : <Truck size={40} className="text-gray-300" />}
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-800">{v.vehicle_type}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${v.approval_status === 'Approved' ? 'bg-green-100 text-green-700' : v.approval_status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{v.approval_status}</span>
              </div>
              <p className="text-sm font-mono text-gray-500">{v.vehicle_number}</p>
              <div className="text-xs text-gray-400 space-y-0.5">
                <p>Capacity: {v.vehicle_capacity || 'N/A'}</p>
                <p>Location: {v.current_location || 'N/A'}</p>
                <p>Status: <span className={v.status === 'Available' ? 'text-green-600' : 'text-orange-600'}>{v.status}</span></p>
              </div>
              <div className="flex gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" className="flex-1"><Edit size={14} /> Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(v.id)} className="text-red-500"><Trash2 size={14} /></Button>
              </div>
            </div>
          </div>
        ))}
        {vehicles.length === 0 && !showForm && (
          <div className="col-span-full bg-white rounded-xl shadow-sm p-12 text-center">
            <Truck size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 mb-3">No vehicles registered yet</p>
            <Button className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90" onClick={() => setShowForm(true)}><Plus size={16} /> Add Your First Vehicle</Button>
          </div>
        )}
      </div>
    </div>
  );
}